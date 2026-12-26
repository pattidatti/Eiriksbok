"""Leser inn manuset til en storfilm (filmer/<film>/manus.json) med samme stemme, regi og kvote som scripts/film-lyd/lag_lyd.py.
Legger film/storfilm/<film>.json og mp3-en i R2. Hopper over manus som alt er lest inn. python motor/stemme.py <film> [--bare-telle]. Bare den ene filmen: ellers kunne en endret regi lest inn alle filmene på nytt og brukt opp kvoten.
Bytter stemmen klang underveis (stemmesjekk.py), leses filmen inn én gang til, og det jevneste opptaket beholdes.
Hele Eiriksbok har høyst EKSTRA slike omtak i døgnet, så de åtte andre opptakene alltid er til nye filmer. Alt som ikke er en films første opptak, er et omtak. Vil du ha et nytt opptak av samme manus: øk "opptak" (1, 2 ...) i manus.json.
Flere klipp i ett opptak: "sammen": ["klipp-b"] i manus.json til det første. Manusene leses inn etter hverandre i samme forespørsel, og hvert klipp får sin egen <film>.json som peker på sin del av lydfila. Det koster ett opptak.
Til sammen høyst to ulike stemmer og SAMMEN_ORD ord. Regien kan være ulik fra klipp til klipp.
Manus: {"tittel", "kilde": "/fag/emne/artikkel", "scener": [{"id", "replikker": [{"si", "uttale"?}]}]}"""
import json, sys, urllib.error, urllib.request; from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'scripts/film-lyd')); import lag_lyd as L; import stemmesjekk
# En youtuber har egen stemme og regi i manus.json. Uten dem brukes fortellerstemmen.
_m = json.loads((R / 'storfilm/filmer' / sys.argv[1] / 'manus.json').read_text('utf8')); 
if _m.get('stum'): print(0 if '--bare-telle' in sys.argv else 'Stumt klipp: ingen stemme og ingen kvote. Kjør motor/stum.py.'); sys.exit()
STD = L.STEMME, L.REGI
SAMMEN_ORD = 520
# To som snakker sammen (klipp): "stemmer": {"vert": {"stemme", "regi"}, "gjest": {...}} i manus.json, og "hvem": "vert" på hver replikk. Alt leses inn i ett opptak. Gemini tar høyst to stemmer. En replikk kan ha sin egen korte "regi". "omtak": false gir aldri mer enn ett opptak.
def roller(m):
    """Hvem som sier hver replikk, og fingeravtrykket. En youtuber har egen "stemme" og "regi". Uten dem brukes fortellerstemmen."""
    S = m.get('stemmer'); n = sum(len(s['replikker']) for s in m['scener'])
    if not S: L.STEMME, L.REGI = m.get('stemme', STD[0]), m.get('regi', STD[1]); return None, [None] * n
    if len(S) != 2: sys.exit('"stemmer" må ha nøyaktig to navn. Er det bare én som snakker, bruk "stemme" og "regi".')
    hvem = [r.get('hvem') for s in m['scener'] for r in s['replikker']]
    if set(hvem) != set(S): sys.exit(f'Hver replikk må ha "hvem", og begge må si noe: {sorted(S)}. Fant {sorted(map(str, set(hvem)))}')
    L.STEMME = ' og '.join(v['stemme'] for v in S.values()); egen = [r.get('regi') for s in m['scener'] for r in s['replikker']]; L.REGI = json.dumps([S, hvem] + ([egen] if any(egen) else []), ensure_ascii=False, sort_keys=True); return S, hvem
def avtrykk(m): roller(m); return L.fingeravtrykk(L.replikker(m))
def les_inn(ms):
    if len(ms) == 1 and not ms[0].get('stemmer'): roller(ms[0]); return L.tts(L.filmtekst(L.replikker(ms[0])))
    innhold, stemmer = [], {}
    for m in ms:
        S, hvem = roller(m); std = {'stemme': L.STEMME, 'regi': L.REGI}
        for r, h, egen in zip(L.replikker(m), hvem, [r.get('regi') for s in m['scener'] for r in s['replikker']]):
            v = S[h] if S else std; navn = h if len(ms) == 1 else v['stemme']; stemmer[navn] = v['stemme']
            innhold.append({'type': 'text', 'text': r['tekst'], 'annotations': [{'type': 'speech_metadata', 'speaker': navn, 'style': S and egen or v['regi']}]})
    if len(stemmer) == 1:
        for x in innhold: del x['annotations'][0]['speaker']
        return L.tts('', innhold, [{'voice': v} for v in stemmer.values()])
    return L.tts('', innhold, {'speakers': [{'speaker': k, 'voice': v} for k, v in stemmer.items()]})
def skifte(mp3, rs, m):
    # Hver stemme sjekkes for seg. Med færre enn ti replikker er det for lite å måle på.
    S, hvem = roller(m); ut = [(0.0, 0)]
    for k in S or [None]:
        nr = [i for i in range(len(rs)) if not S or hvem[i] == k]
        if S or m.get('format') == 'klipp':
            if len(nr) < 10 or sum(rs[i]['slutt'] - rs[i]['start'] >= 1 for i in nr) < 8: continue
        d, i = stemmesjekk.skifte(mp3, [rs[i] for i in nr], L.ffmpeg()); ut.append((d, nr[i]))
    return max(ut)
def del_opp(data, ms):
    """Én <film>.json for hvert manus. Alle peker på samme lydfil, men hver har bare sine egne replikker og tider."""
    ut, i = [], 0
    for m in ms:
        n = sum(len(s['replikker']) for s in m['scener']); fp = avtrykk(m); ut.append({**data, 'hash': fp, 'stemme': L.STEMME, 'opptak': m.get('opptak', 1), 'replikker': [dict(r) for r in data['replikker'][i:i + n]]}); i += n
    assert i == len(data['replikker']); return ut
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
FILM = sys.argv[1]; NAVN = [FILM, *_m.get('sammen', [])]; MS = [json.loads((R / 'storfilm/filmer' / f / 'manus.json').read_text('utf8')) for f in NAVN]
if len(MS) > 1:
    if not all(m.get('kanal') and not m.get('stum') for m in MS): sys.exit('"sammen" er bare for kanaler og klipp med stemme. En artikkelfilm er så lang at stemmen kan bytte klang.')
    ordtall = sum(len(r['si'].split()) for m in MS for s in m['scener'] for r in s['replikker']); antall = {v['stemme'] for m in MS for v in (m['stemmer'].values() if m.get('stemmer') else [{'stemme': m.get('stemme', STD[0])}])}
    if ordtall > SAMMEN_ORD: sys.exit(f'{ordtall} ord til sammen. Høyst {SAMMEN_ORD} i ett opptak.')
    if len(antall) > 2: sys.exit(f'Gemini tar høyst to stemmer i ett opptak. Manusene bruker {sorted(antall)}. La klippene dele de samme to, med hver sin regi.')
G = {f: lagret(f) for f in NAVN}; mangler = [(FILM, _m)] if any(G[f].get('hash') != avtrykk(m) or G[f].get('opptak', 1) < m.get('opptak', 1) for f, m in zip(NAVN, MS)) else []
if '--bare-telle' in sys.argv: print(len(mangler)); sys.exit()
lager = L.R2(); feil = []
for film, m in mangler:
    kvote = L.Kvote(lager); print(' + '.join(NAVN), sum(len(L.filmtekst(L.replikker(x))) for x in MS), 'tegn', kvote.brukt(), 'opptak brukt i dag', flush=True)
    best = None
    if m.get('kanal') and kanalbruk(lager, kvote) >= KANAL: feil.append(f'{film}: kanalene har brukt sine {KANAL} opptak i dag. Resten er til artikkelfilmene. Kjør jobben på nytt etter 08 UTC'); continue
    if G[film] and not m.get('kanal') and omtak(lager, kvote) >= EKSTRA: feil.append(f'{film}: dagens {EKSTRA} omtak er brukt, så resten av kvoten er til nye filmer. Kjør jobben på nytt etter 08 UTC'); continue
    for forsok in range(2):
        if forsok and (m.get('kanal') or m.get('omtak') is False): break  # et omtak ville tatt opptaket til neste klipp
        if forsok and omtak(lager, kvote) >= EKSTRA: print('  dagens omtak er brukt', flush=True); break
        if m.get('kanal'): kanalbruk(lager, kvote, 1)  # telles før kallet, så et feilet forsøk også teller
        try: pcm = les_inn(MS)
        except L.KvoteBrukt:
            kvote.noter(L.KVOTE)
            if best: break
            sys.exit('Dagens opptak er brukt opp. Kvoten nullstilles ved midnatt i California (08 UTC om vinteren). Kjør jobben på nytt da.')
        except L.UtenLyd as e: kvote.noter(kvote.brukt() + 1); m.get('kanal') or omtak(lager, kvote, 1); feil.append(f'{film}: {e}') if not best else None; break
        kvote.noter(kvote.brukt() + 1)
        if (forsok or G[film]) and not m.get('kanal'): omtak(lager, kvote, 1)
        data, mp3 = L.lag_film(f'storfilm/{film}', {'scener': [s for x in MS for s in x['scener']]}, pcm); deler = del_opp(data, MS); styrke, nr = max(skifte(mp3, d['replikker'], x) for d, x in zip(deler, MS)); data = {'skifte': styrke, 'deler': deler, 'varighet': data['varighet'], 'lyd': data['lyd']}
        print(f'  stemmeskifte {styrke} ved replikk {nr} (grense {stemmesjekk.GRENSE})', flush=True)
        if not best or styrke < best[0]['skifte']: best = (data, mp3)
        if styrke <= stemmesjekk.GRENSE or kvote.brukt() >= L.KVOTE: break
    if not best: continue
    data, mp3 = best
    if data['skifte'] > stemmesjekk.GRENSE and m.get('kanal'): print('  Stemmen bytter klang underveis. Kanaler har ikke omtak, så opptaket brukes. Skriv det i rapporten.')
    elif data['skifte'] > stemmesjekk.GRENSE: feil.append(f"{film}: stemmen bytter klang underveis ({data['skifte']}). Opptaket er lagret, men øk \"opptak\" i manus.json og prøv igjen")
    lager.skriv(f"film/storfilm/{data['lyd']}", mp3, 'audio/mpeg')
    for navn, d, x in zip(NAVN, data['deler'], MS):
        for ut, r in zip(d['replikker'], (r for s in x['scener'] for r in s['replikker'])): ut['si'] = r['si']
        d['skifte'] = data['skifte']; L.skriv_json(lager, f'film/storfilm/{navn}.json', d); print('  ferdig:', navn, round(d['replikker'][0]['start'], 1), 'til', round(d['replikker'][-1]['slutt'], 1), 's', flush=True)
if feil: sys.exit('Feil med stemmen: ' + '; '.join(feil))
