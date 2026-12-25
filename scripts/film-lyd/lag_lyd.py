#!/usr/bin/env python3
"""
Lager fortellerstemmen til artikkelfilmene og legger den i R2-bøtta `eiriksbok-lyd`.
Kjøres av `.github/workflows/film-lyd.yml` hver time. Workeren i `cloudflare/lyd-worker/`
viser lyden til filmspilleren (`src/features/film/useFilmNarrator.ts`).

For hvert manus i `src/features/film/manus/<fag>/<emne>/<id>.json`:

1. Regner ut et fingeravtrykk av alt som påvirker lyden (modell, stemme, regi, pauser,
   replikkene). Står samme fingeravtrykk i `filmer.json` i bøtta, hoppes filmen over.
2. Leser HELE filmen i ett kall til Gemini TTS. Gratisnivået gir 10 kall i døgnet, så ett kall
   per film er grensen for hvor mange filmer som får lyd per døgn.
3. Finner start og slutt for hver replikk med Nasjonalbibliotekets norske Whisper. Opptaket
   klippes ikke; bare ved sceneskift skyves det inn stillhet så pausen blir minst ett sekund.

Opptaket brukes alltid som det er. Whisper er bare klokka som sier når hver replikk begynner, og
feller ingen dom over stemmen: kvoten er for knapp til å lese en film to ganger.

Bare filmer uten brukbar lyd leses inn, de nyeste først. En film med lyd fra en eldre stemme
beholder den så lenge replikkene er de samme: filmene skal erstattes av storfilmer, og kvoten
trengs der. `--film ... --tving` leser inn en enkelt film på nytt likevel.
Eldre filmer får bare den delen av kvoten som ikke holdes av til filmene som kommer senere i
døgnet (`reserve()`). Når kvoten er brukt opp, stopper jobben uten feil og fortsetter neste døgn.

Bøtta (alt lastes opp med wrangler):
    film/<fag>/<emne>/<id>-<avtrykk>.mp3   lyden, fingeravtrykk i navnet (kan caches for alltid)
    film/<fag>/<emne>/<id>.json            tidene, og hvilken mp3 som gjelder
    filmer.json                            oversikt med fingeravtrykk for alle filmer
    kvote.json                             hvor mange kall til Gemini som er brukt i dag

Bruk:
    python scripts/film-lyd/lag_lyd.py                       # lag det som mangler
    python scripts/film-lyd/lag_lyd.py --bare-telle          # bare tell
    python scripts/film-lyd/lag_lyd.py --film historie/industriell-revolusjon/titanic --tving
    python scripts/film-lyd/lag_lyd.py --mappe /tmp/lyd      # lokal test: mappe i stedet for R2

Miljø: GEMINI_API_KEY, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID.
"""

from __future__ import annotations

import argparse
import base64
import datetime as dt
import difflib
import hashlib
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from zoneinfo import ZoneInfo

REPO = Path(__file__).resolve().parents[2]
MANUS = REPO / 'src' / 'features' / 'film' / 'manus'
BOTTE = 'eiriksbok-lyd'
WORKER = 'https://eiriksbok-lyd.eiriksbok.workers.dev'

# Alt som påvirker lyden står her. Endres noe, får alle filmer nytt fingeravtrykk og lages på nytt.
MODELL = 'gemini-3.8-flash-lite-tts'
STEMME = 'Algieba'
# Gemini leser teksten ordrett. Regien må ligge i eget felt, ellers leses den høyt.
REGI = (
    'warm, engaged Norwegian documentary narrator for teenagers, calm pace, clear pronunciation, '
    'suspense when something happens'
)
PAUSE_REPLIKK = 0.8  # brukes ikke i opptaket, men skiller replikk fra scene i `replikker()`
PAUSE_SCENE = 1.4
MIN_SCENEPAUSE = 1.0
FORMATVERSJON = 2

RATE = 24000
MP3_BITRATE = '64k'
# Gratisnivået: 10 opptak i døgnet. Døgnet begynner ved midnatt i California.
KVOTE = 10
KVOTESONE = ZoneInfo('America/Los_Angeles')
# Når filmrutina pleier å levere (UTC). Hver levering som gjenstår i døgnet, får holdt av ett kall.
LEVERINGER = [(11, 0), (17, 15), (22, 45), (4, 40)]
NY_DAGER = 3  # så lenge regnes en film uten lyd som ny
WHISPER = 'NbAiLab/nb-whisper-medium'

TTS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'


# ---------- lager ----------


class R2:
    """Bøtta i Cloudflare R2, via wrangler."""

    def _wrangler(self, *args: str) -> subprocess.CompletedProcess:
        # LYD_R2_LOKAL=<mappe> bruker wranglers lokale R2 (testing med `wrangler dev --persist-to`).
        lokal = os.environ.get('LYD_R2_LOKAL')
        hvor = ['--local', '--persist-to', lokal] if lokal else ['--remote']
        return subprocess.run(
            ['npx', '--yes', 'wrangler@4', 'r2', 'object', *args, *hvor],
            capture_output=True,
            text=True,
        )

    def les(self, nokkel: str) -> bytes | None:
        with tempfile.TemporaryDirectory() as d:
            fil = Path(d) / 'ut'
            r = self._wrangler('get', f'{BOTTE}/{nokkel}', '--file', str(fil))
            if r.returncode != 0:
                tekst = (r.stdout + r.stderr).lower()
                if 'not found' in tekst or 'does not exist' in tekst or 'no such' in tekst:
                    return None
                sys.exit(f'Kunne ikke lese {nokkel} fra R2:\n{r.stdout}{r.stderr}')
            return fil.read_bytes()

    def skriv(self, nokkel: str, data: bytes, type_: str) -> None:
        with tempfile.TemporaryDirectory() as d:
            fil = Path(d) / 'inn'
            fil.write_bytes(data)
            r = self._wrangler('put', f'{BOTTE}/{nokkel}', '--file', str(fil), '--content-type', type_)
            if r.returncode != 0:
                sys.exit(f'Kunne ikke skrive {nokkel} til R2:\n{r.stdout}{r.stderr}')

    def les_apent(self, nokkel: str) -> bytes | None:
        """Leser en offentlig fil gjennom Workeren. Mye raskere enn wrangler når det er mange."""
        if os.environ.get('LYD_R2_LOKAL'):
            return self.les(nokkel)
        req = urllib.request.Request(f'{WORKER}/{nokkel}', headers={'User-Agent': 'film-lyd'})
        for forsok in range(3):
            try:
                with urllib.request.urlopen(req, timeout=30) as svar:
                    return svar.read()
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    return None
                if forsok == 2:
                    raise
            except (urllib.error.URLError, TimeoutError):
                if forsok == 2:
                    raise
            time.sleep(3 * (forsok + 1))

    def slett(self, nokkel: str) -> None:
        self._wrangler('delete', f'{BOTTE}/{nokkel}')


class Mappe:
    """En lokal mappe med samme oppsett som bøtta, til testing."""

    def __init__(self, rot: Path):
        self.rot = rot

    def les(self, nokkel: str) -> bytes | None:
        fil = self.rot / nokkel
        return fil.read_bytes() if fil.exists() else None

    les_apent = les

    def skriv(self, nokkel: str, data: bytes, type_: str) -> None:
        fil = self.rot / nokkel
        fil.parent.mkdir(parents=True, exist_ok=True)
        fil.write_bytes(data)

    def slett(self, nokkel: str) -> None:
        (self.rot / nokkel).unlink(missing_ok=True)


def les_json(lager, nokkel: str, standard: dict) -> dict:
    data = lager.les(nokkel)
    return json.loads(data) if data else standard


def skriv_json(lager, nokkel: str, data: dict) -> None:
    tekst = json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + '\n'
    lager.skriv(nokkel, tekst.encode('utf-8'), 'application/json; charset=utf-8')


# ---------- manus ----------


def finn_manus(manusmappe: Path) -> list[tuple[str, dict]]:
    """(nøkkel, manus) der nøkkel er artikkelstien uten skråstrek først, f.eks. historie/x/titanic."""
    ut = []
    for fil in sorted(manusmappe.rglob('*.json')):
        nokkel = fil.relative_to(manusmappe).with_suffix('').as_posix()
        ut.append((nokkel, json.loads(fil.read_text(encoding='utf-8'))))
    return ut


def sist_endret(manusmappe: Path) -> dict[str, int]:
    """Nøkkel -> når manuset sist ble endret i git. Tomt uten historikk; da blir rekkefølgen alfabetisk."""
    try:
        logg = subprocess.run(
            ['git', 'log', '--no-renames', '--diff-filter=AM', '--relative', '--name-only', '--format=@%ct', '--', '.'],
            cwd=manusmappe, capture_output=True, text=True, check=True,
        ).stdout
    except (OSError, subprocess.CalledProcessError):
        return {}
    ut: dict[str, int] = {}
    tid = 0
    for linje in logg.splitlines():
        if linje.startswith('@'):
            tid = int(linje[1:])
        elif linje.endswith('.json'):
            ut.setdefault(linje.removesuffix('.json'), tid)
    return ut


def replikker(manus: dict) -> list[dict]:
    """Flat liste med det stemmen skal si, og pausen etter hver replikk."""
    ut = []
    for scene in manus['scener']:
        rs = scene['replikker']
        for i, r in enumerate(rs):
            ut.append(
                {
                    'tekst': r.get('uttale') or r['si'],
                    'pause': PAUSE_SCENE if i == len(rs) - 1 else PAUSE_REPLIKK,
                }
            )
    return ut


def fingeravtrykk(rs: list[dict]) -> str:
    grunnlag = {
        'versjon': FORMATVERSJON,
        'modell': MODELL,
        'stemme': STEMME,
        'regi': REGI,
        'bitrate': MP3_BITRATE,
        'replikker': [[r['tekst'], r['pause']] for r in rs],
    }
    return hashlib.sha256(json.dumps(grunnlag, ensure_ascii=False).encode()).hexdigest()[:16]


def filmtekst(rs: list[dict]) -> str:
    """Hele filmen som én tekst, med blank linje mellom scenene."""
    ut = ''
    for r in rs:
        ut += r['tekst'] + ('\n\n' if r['pause'] == PAUSE_SCENE else ' ')
    return ut.strip()


# ---------- stemme ----------


class KvoteBrukt(Exception):
    """Døgnkvoten på gratisnivået er brukt opp."""


class UtenLyd(Exception):
    """Gemini svarte, men uten lyd."""


class Kvote:
    """Teller kallene til Gemini, så gamle filmer ikke bruker opp kvoten til de nye."""

    def __init__(self, lager):
        self.lager = lager
        self.data = les_json(lager, 'kvote.json', {})

    def _dag(self) -> str:
        return dt.datetime.now(KVOTESONE).date().isoformat()

    def brukt(self) -> int:
        return self.data.get('kall', 0) if self.data.get('dag') == self._dag() else 0

    def noter(self, kall: int) -> None:
        self.data = {'dag': self._dag(), 'kall': kall}
        skriv_json(self.lager, 'kvote.json', self.data)

    def plass_til_gamle(self) -> bool:
        return self.brukt() + reserve(dt.datetime.now(dt.timezone.utc)) < KVOTE


def reserve(naa: dt.datetime) -> int:
    """Kall som holdes av: ett per film som gjenstår i kvotedøgnet."""
    i_morgen = naa.astimezone(KVOTESONE).date() + dt.timedelta(days=1)
    nullstilles = dt.datetime.combine(i_morgen, dt.time(), KVOTESONE)
    igjen = 0
    for dager in (0, 1):
        for time_, minutt in LEVERINGER:
            t = dt.datetime.combine(
                naa.date() + dt.timedelta(days=dager), dt.time(time_, minutt), dt.timezone.utc
            )
            igjen += naa < t < nullstilles
    return igjen


def finn_lyd(svar) -> str | None:
    """Base64-lyden ligger et stykke ned i svaret."""
    if isinstance(svar, dict):
        data = svar.get('data')
        if isinstance(data, str) and len(data) > 1000:
            return data
        svar = list(svar.values())
    if isinstance(svar, list):
        for x in svar:
            funnet = finn_lyd(x)
            if funnet:
                return funnet
    return None


def tts(tekst: str, innhold: list | None = None, tale: dict | None = None) -> bytes:
    """Rå 16-bit PCM, mono, 24 kHz. `innhold` og `tale` brukes når flere stemmer snakker sammen (storfilm/motor/stemme.py)."""
    nokkel = os.environ.get('GEMINI_API_KEY', '').strip()
    if not nokkel:
        sys.exit('GEMINI_API_KEY mangler.')
    kropp = json.dumps(
        {
            'model': MODELL,
            'input': [
                {
                    'type': 'user_input',
                    'content': innhold
                    or [
                        {
                            'type': 'text',
                            'text': tekst,
                            'annotations': [{'type': 'speech_metadata', 'style': REGI}],
                        }
                    ],
                }
            ],
            'response_format': {'type': 'audio'},
            'generation_config': {'speech_config': tale or [{'voice': STEMME}]},
        }
    ).encode()
    hoder = {'Content-Type': 'application/json', 'x-goog-api-key': nokkel}
    for forsok in range(4):
        try:
            req = urllib.request.Request(TTS_URL, data=kropp, headers=hoder)
            with urllib.request.urlopen(req, timeout=600) as svar:
                data = json.loads(svar.read())
            break
        except urllib.error.HTTPError as e:
            melding = e.read().decode(errors='replace')[:600]
            if e.code == 429 and 'per day' in melding:
                raise KvoteBrukt(melding) from None
            if e.code in (429, 500, 503) and forsok < 3:
                time.sleep(30 * (forsok + 1))
                continue
            sys.exit(f'Gemini TTS svarte {e.code}: {melding}')
        except (urllib.error.URLError, TimeoutError):
            if forsok < 3:
                time.sleep(10 * (forsok + 1))
                continue
            raise
    lyd = finn_lyd(data)
    if not lyd:
        raise UtenLyd(json.dumps(data)[:300])
    with wave.open(io.BytesIO(base64.b64decode(lyd))) as w:
        assert w.getframerate() == RATE and w.getnchannels() == 1 and w.getsampwidth() == 2
        return w.readframes(w.getnframes())


# ---------- klokke ----------

_whisper = None


def whisper():
    global _whisper
    if _whisper is None:
        from faster_whisper import WhisperModel
        from huggingface_hub import snapshot_download

        sti = snapshot_download(WHISPER, allow_patterns=['ct2/*'])
        _whisper = WhisperModel(f'{sti}/ct2', device='cpu', compute_type='int8')
    return _whisper


def normaliser(tekst: str) -> str:
    from num2words import num2words

    t = tekst.lower()
    t = re.sub(r'(?<=\d)[ .](?=\d{3}\b)', '', t)  # «1 500» og «1.500» -> 1500

    def tall(m: re.Match) -> str:
        n = int(m.group())
        if 1100 <= n <= 1999:  # årstall: «fjorten hundre og femti», ikke «ett tusen fire hundre»
            rest = f' og {num2words(n % 100, lang="no")}' if n % 100 else ''
            return f' {num2words(n // 100, lang="no")} hundre{rest} '
        return f' {num2words(n, lang="no")} '

    t = re.sub(r'\d+', tall, t)
    t = re.sub(r'[^a-zæøå0-9 ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()


def til_16k(pcm: bytes):
    import numpy as np

    a = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    x = np.linspace(0, len(a) - 1, int(len(a) * 16000 / RATE))
    return np.interp(x, np.arange(len(a)), a).astype(np.float32)


def hor_ord(pcm: bytes, vad: bool = True) -> list[tuple[str, float, float]]:
    """(ord, start, slutt) for hele opptaket."""
    segs, _ = whisper().transcribe(
        til_16k(pcm),
        language='no',
        beam_size=5,
        condition_on_previous_text=False,
        word_timestamps=True,
        vad_filter=vad,
    )
    return [(o.word, o.start, o.end) for s in segs for o in s.words]


# ---------- tider ----------

VINDU = RATE // 100  # 10 ms
STILLE_RMS = 250


def pauser(rms, fra: int, til: int) -> list[tuple[int, int]]:
    """(lengde, midtpunkt) i 10 ms-vinduer for stille partier mellom `fra` og `til`."""
    ut = []
    start = None
    for p in range(max(0, fra), min(til, len(rms)) + 1):
        stille = p < min(til, len(rms)) and rms[p] < STILLE_RMS
        if stille and start is None:
            start = p
        if not stille and start is not None:
            ut.append((p - start, (start + p) // 2))
            start = None
    return ut


def finn_treff(
    rs: list[dict], ordliste: list[tuple[str, float, float]]
) -> list[tuple[float, float, float] | None]:
    """Per replikk: (start på første, start på siste, slutt på siste) gjenkjente ord, eller None."""
    hort_ord, hort_i = [], []
    for i, (o, _, _) in enumerate(ordliste):
        for t in normaliser(o).split():
            hort_ord.append(t)
            hort_i.append(i)
    fasit_ord, fasit_replikk = [], []
    for i, r in enumerate(rs):
        for t in normaliser(r['tekst']).split():
            fasit_ord.append(t)
            fasit_replikk.append(i)
    treff: list[list[int]] = [[] for _ in rs]
    like = difflib.SequenceMatcher(None, fasit_ord, hort_ord, autojunk=False).get_matching_blocks()
    for b in like:
        for k in range(b.size):
            treff[fasit_replikk[b.a + k]].append(hort_i[b.b + k])
    return [
        (ordliste[min(t)][1], ordliste[max(t)][1], ordliste[max(t)][2]) if t else None for t in treff
    ]


def finn_hull(treff: list, lengde: float) -> list[tuple[int, int, float, float]]:
    """(første, siste, fra, til) for hver rekke av replikker uten treff. Tidene er i sekunder."""
    ut = []
    i = 0
    while i < len(treff):
        if treff[i]:
            i += 1
            continue
        j = i
        while j + 1 < len(treff) and not treff[j + 1]:
            j += 1
        fra = treff[i - 1][2] if i else 0.0
        til = treff[j + 1][0] if j + 1 < len(treff) else lengde
        ut.append((i, j, fra, til))
        i = j + 1
    return ut


def finn_grenser(a, rs: list[dict], ordliste: list[tuple[str, float, float]]) -> list[int]:
    """Sample-grensene mellom replikkene: len(rs) + 1 tall, fra 0 til len(a)."""
    import numpy as np

    lengde = len(a) / RATE
    treff = finn_treff(rs, ordliste)

    # Whisper hopper av og til over noen sekunder i et langt opptak. Lytt på nytt, bare der.
    for i, j, fra, til in finn_hull(treff, lengde):
        if til - fra < 0.3:
            continue
        print(f'  lytter på nytt etter replikk {i + 1}-{j + 1} ({fra:.0f}-{til:.0f} s)', flush=True)
        nye = hor_ord(a[int(fra * RATE) : int(til * RATE)].tobytes(), vad=False)
        ordliste = sorted(
            [o for o in ordliste if o[1] < fra or o[1] >= til]
            + [(o, s + fra, e + fra) for o, s, e in nye],
            key=lambda o: o[1],
        )
    treff = finn_treff(rs, ordliste)

    # Fortsatt ingen gjenkjente ord: del plassen mellom naboene etter tekstlengde.
    for i, j, fra, til in finn_hull(treff, lengde):
        tegn = [len(r['tekst']) for r in rs[i : j + 1]]
        p = fra
        for k, n in zip(range(i, j + 1), tegn):
            slutt = p + (til - fra) * n / sum(tegn)
            # Litt slingring, så grensen legges i en pause i nærheten.
            treff[k] = (p + 0.3, max(p, slutt - 0.6), slutt)
            p = slutt

    rms = np.array(
        [np.sqrt(np.mean(a[i : i + VINDU].astype(float) ** 2)) for i in range(0, len(a) - VINDU, VINDU)]
    )
    grenser = [0]
    for i in range(len(rs) - 1):
        # Midt i den lengste stillheten mellom siste ord i denne og første ord i neste.
        fra = int(treff[i][1] * 100)
        til = int(treff[i + 1][0] * 100) + 30
        funnet = pauser(rms, fra, til)
        midt = max(funnet)[1] if funnet else til - 32
        grenser.append(max(midt * VINDU, grenser[-1] + VINDU))
    grenser.append(len(a))
    return grenser


# ---------- film ----------


def lag_film(nokkel: str, manus: dict, pcm: bytes) -> tuple[dict, bytes]:
    """Tider og ferdig mp3 for et opptak. Bruker ikke kvote."""
    import numpy as np

    rs = replikker(manus)
    a = np.frombuffer(pcm, dtype=np.int16)
    grenser = finn_grenser(a, rs, hor_ord(a.tobytes()))

    # Første og siste hørbare sample i hver replikk, i opptaket slik det er.
    spenn = []
    for i in range(len(rs)):
        over = np.nonzero(np.abs(a[grenser[i] : grenser[i + 1]].astype(int)) > 400)[0]
        if len(over) == 0:
            over = [0, grenser[i + 1] - grenser[i] - 1]
        spenn.append((grenser[i] + int(over[0]), grenser[i] + int(over[-1])))

    # Skyv inn stillhet ved sceneskift. Selve talen røres ikke.
    biter, tider = [], []
    kopiert = lagt_til = 0
    for i, r in enumerate(rs):
        if i and rs[i - 1]['pause'] == PAUSE_SCENE:
            ekstra = max(0, int(MIN_SCENEPAUSE * RATE) - (spenn[i][0] - spenn[i - 1][1]))
            biter += [a[kopiert : grenser[i]], np.zeros(ekstra, dtype=np.int16)]
            kopiert = grenser[i]
            lagt_til += ekstra
        tider.append(
            {
                'tekst': r['tekst'],
                'start': round((spenn[i][0] + lagt_til) / RATE, 3),
                'slutt': round((spenn[i][1] + lagt_til) / RATE, 3),
            }
        )
    biter.append(a[kopiert:])
    lyd = np.concatenate(biter)

    data = {
        'versjon': FORMATVERSJON,
        'hash': fingeravtrykk(rs),
        'modell': MODELL,
        'stemme': STEMME,
        'lyd': '',  # settes under, når lyden er kodet
        'varighet': round(len(lyd) / RATE, 3),
        'laget': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),
        'replikker': tider,
    }
    mp3 = kod_mp3(lyd.tobytes())
    # Filnavnet følger innholdet i lydfila, ikke manuset: samme manus lest på nytt gir litt
    # annen lyd og andre tider. Med nytt navn kan nettleseren cache lyden for alltid uten å
    # blande gammel lyd med nye tider.
    data['lyd'] = f'{Path(nokkel).name}-{hashlib.sha256(mp3).hexdigest()[:16]}.mp3'
    return data, mp3


def ffmpeg() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        return 'ffmpeg'


def kod_mp3(pcm: bytes) -> bytes:
    r = subprocess.run(
        [
            ffmpeg(), '-loglevel', 'error', '-y',
            '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
            '-c:a', 'libmp3lame', '-b:a', MP3_BITRATE, '-f', 'mp3', '-',
        ],
        input=pcm,
        capture_output=True,
        check=True,
    )
    return r.stdout


def har_lyd(lager, oversikt: dict, nokkel: str, manus: dict) -> bool:
    """Finnes det lyd spilleren kan bruke nå? Den krever samme replikker som i manuset."""
    if nokkel not in oversikt['filmer']:
        return False
    svar = lager.les_apent(f'film/{nokkel}.json')
    data = json.loads(svar) if svar else {}
    return [r['tekst'] for r in data.get('replikker', [])] == [r['tekst'] for r in replikker(manus)]


def publiser(lager, oversikt: dict, nokkel: str, data: dict, mp3: bytes) -> None:
    # Rekkefølgen betyr noe: mp3 først, så tidsfila som peker på den. Da finnes det aldri
    # en tidsfil som peker på en mp3 som ikke er lastet opp ennå.
    mappe = f'film/{Path(nokkel).parent.as_posix()}'
    gammel = oversikt['filmer'].get(nokkel, {}).get('lyd')
    lager.skriv(f'{mappe}/{data["lyd"]}', mp3, 'audio/mpeg')
    skriv_json(lager, f'film/{nokkel}.json', data)
    oversikt['filmer'][nokkel] = {k: data[k] for k in ('hash', 'lyd', 'varighet', 'laget')}
    skriv_json(lager, 'filmer.json', oversikt)
    if gammel and gammel != data['lyd']:
        lager.slett(f'{mappe}/{gammel}')


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument('--film', help='bare denne filmen, f.eks. historie/industriell-revolusjon/titanic')
    p.add_argument('--tving', action='store_true', help='lag på nytt selv om lyden er oppdatert')
    p.add_argument('--bare-telle', action='store_true', help='skriv antall filmer som mangler lyd')
    p.add_argument('--mappe', type=Path, help='lokal mappe i stedet for R2 (testing)')
    a = p.parse_args()

    lager = Mappe(a.mappe) if a.mappe else R2()
    oversikt = les_json(lager, 'filmer.json', {'filmer': {}})

    alle = finn_manus(MANUS)
    if a.film:
        alle = [(n, m) for n, m in alle if n == a.film]
        if not alle:
            sys.exit(f'Fant ikke manus for {a.film}')

    mangler = [
        (n, m)
        for n, m in alle
        if a.tving or oversikt['filmer'].get(n, {}).get('hash') != fingeravtrykk(replikker(m))
    ]
    # Lyd fra en eldre stemme er god nok. Den leses bare inn på nytt når noen ber om det.
    if not a.tving:
        with ThreadPoolExecutor(12) as t:
            har = list(t.map(lambda x: har_lyd(lager, oversikt, *x), mangler))
        mangler = [x for x, h in zip(mangler, har) if not h]
    if a.bare_telle:
        for n, _ in mangler:
            print(f'mangler: {n}', file=sys.stderr)
        print(len(mangler))
        return
    if not mangler:
        print('All filmlyd er oppdatert.')
        return

    # En film er ny når manuset er endret de siste dagene.
    tid = sist_endret(MANUS)
    grense = time.time() - NY_DAGER * 86400
    nye = {n for n, _ in mangler if tid.get(n, 0) > grense}
    mangler.sort(key=lambda x: -tid.get(x[0], 0))

    kvote = Kvote(lager)
    uten_lyd = []
    for nr, (nokkel, manus) in enumerate(mangler):
        venter = len(mangler) - nr
        if nokkel not in nye and not a.film and not kvote.plass_til_gamle():
            print(
                f'PAUSE: {kvote.brukt()} av {KVOTE} opptak er brukt i dag, resten holdes av til '
                f'nye filmer. {venter} filmer venter.'
            )
            break
        tekst = filmtekst(replikker(manus))
        print(f'{nokkel}: {len(tekst)} tegn', flush=True)
        try:
            pcm = tts(tekst)
        except KvoteBrukt:
            kvote.noter(KVOTE)
            print(f'STOPP: døgnkvoten er brukt opp. {venter} filmer venter til neste døgn.')
            break
        except UtenLyd as e:
            kvote.noter(kvote.brukt() + 1)
            uten_lyd.append(nokkel)
            print(f'  Gemini svarte uten lyd: {e}', flush=True)
            continue
        kvote.noter(kvote.brukt() + 1)
        data, mp3 = lag_film(nokkel, manus, pcm)
        publiser(lager, oversikt, nokkel, data, mp3)
        print(f'  ferdig: {data["varighet"]:.0f} s', flush=True)

    if uten_lyd:
        sys.exit(f'Uten lyd fra Gemini: {", ".join(uten_lyd)}')


if __name__ == '__main__':
    main()
