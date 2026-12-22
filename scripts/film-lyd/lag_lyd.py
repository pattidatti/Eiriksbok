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
4. Kontrollerer hver replikk mot manuset. Mangler det mye, forkastes opptaket og filmen
   beholder lyden den har. Etter to forkastede forsøk prøves den ikke igjen før manuset endres.

Filmer uten lyd tas før filmer med lyd fra en eldre stemme, og de nyeste filmene først. Når døgnkvoten er brukt opp,
stopper jobben uten feil og fortsetter neste døgn.

Bøtta (alt lastes opp med wrangler):
    film/<fag>/<emne>/<id>-<avtrykk>.mp3   lyden, fingeravtrykk i navnet (kan caches for alltid)
    film/<fag>/<emne>/<id>.json            tidene, og hvilken mp3 som gjelder
    filmer.json                            oversikt med fingeravtrykk for alle filmer
    forkastet.json                         filmer der kontrollen har stoppet opptaket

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
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
MANUS = REPO / 'src' / 'features' / 'film' / 'manus'
BOTTE = 'eiriksbok-lyd'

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
AVVIK_GRENSE = 0.12  # andel tegn Whisper hører annerledes enn manuset (CER): meldes
# Forkast opptaket når en replikk i praksis mangler, eller mange replikker avviker.
FORKAST_REPLIKK = 0.5
FORKAST_ANDEL = 0.1
MAKS_FORKAST = 2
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

    def slett(self, nokkel: str) -> None:
        self._wrangler('delete', f'{BOTTE}/{nokkel}')


class Mappe:
    """En lokal mappe med samme oppsett som bøtta, til testing."""

    def __init__(self, rot: Path):
        self.rot = rot

    def les(self, nokkel: str) -> bytes | None:
        fil = self.rot / nokkel
        return fil.read_bytes() if fil.exists() else None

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


def lagt_til(manusmappe: Path) -> dict[str, int]:
    """Nøkkel -> når manuset kom inn i git. Tomt uten historikk; da blir rekkefølgen alfabetisk."""
    try:
        logg = subprocess.run(
            ['git', 'log', '--no-renames', '--diff-filter=A', '--relative', '--name-only', '--format=@%ct', '--', '.'],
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


class Forkastet(Exception):
    """Opptaket holder ikke mål."""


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


def tts(tekst: str) -> bytes:
    """Rå 16-bit PCM, mono, 24 kHz."""
    nokkel = os.environ.get('GEMINI_API_KEY', '').strip()
    if not nokkel:
        sys.exit('GEMINI_API_KEY mangler.')
    kropp = json.dumps(
        {
            'model': MODELL,
            'input': [
                {
                    'type': 'user_input',
                    'content': [
                        {
                            'type': 'text',
                            'text': tekst,
                            'annotations': [{'type': 'speech_metadata', 'style': REGI}],
                        }
                    ],
                }
            ],
            'response_format': {'type': 'audio'},
            'generation_config': {'speech_config': [{'voice': STEMME}]},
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
        raise Forkastet(f'Gemini svarte uten lyd: {json.dumps(data)[:300]}')
    with wave.open(io.BytesIO(base64.b64decode(lyd))) as w:
        assert w.getframerate() == RATE and w.getnchannels() == 1 and w.getsampwidth() == 2
        return w.readframes(w.getnframes())


def trim(pcm: bytes) -> bytes:
    """Kutter stillhet før og etter talen, med litt luft igjen, før Whisper får hver replikk."""
    import numpy as np

    a = np.frombuffer(pcm, dtype=np.int16)
    over = np.nonzero(np.abs(a) > 400)[0]
    if len(over) == 0:
        return pcm
    luft = int(0.04 * RATE)
    return a[max(0, over[0] - luft) : min(len(a), over[-1] + luft)].tobytes()


# ---------- kontroll ----------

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
    t = re.sub(r'\d+', lambda m: ' ' + num2words(int(m.group()), lang='no') + ' ', t)
    t = re.sub(r'[^a-zæøå0-9 ]', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()


def til_16k(pcm: bytes):
    import numpy as np

    a = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    x = np.linspace(0, len(a) - 1, int(len(a) * 16000 / RATE))
    return np.interp(x, np.arange(len(a)), a).astype(np.float32)


def hor(pcm: bytes) -> str:
    segs, _ = whisper().transcribe(
        til_16k(pcm), language='no', beam_size=5, condition_on_previous_text=False
    )
    return ' '.join(s.text.strip() for s in segs)


def hor_ord(pcm: bytes) -> list[tuple[str, float, float]]:
    """(ord, start, slutt) for hele opptaket."""
    segs, _ = whisper().transcribe(
        til_16k(pcm),
        language='no',
        beam_size=5,
        condition_on_previous_text=False,
        word_timestamps=True,
        vad_filter=True,
    )
    return [(o.word, o.start, o.end) for s in segs for o in s.words]


def avvik(fasit: str, hort: str) -> float:
    import jiwer

    f, h = normaliser(fasit), normaliser(hort)
    if not f:
        return 0.0
    return float(jiwer.cer(f, h))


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


def finn_grenser(a, rs: list[dict], ordliste: list[tuple[str, float, float]]) -> list[int]:
    """Sample-grensene mellom replikkene: len(rs) + 1 tall, fra 0 til len(a)."""
    import numpy as np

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
    uten = [i for i, t in enumerate(treff) if not t]
    if uten:
        raise Forkastet(f'fant ikke replikk {uten[:5]} i opptaket')

    rms = np.array(
        [np.sqrt(np.mean(a[i : i + VINDU].astype(float) ** 2)) for i in range(0, len(a) - VINDU, VINDU)]
    )
    grenser = [0]
    for i in range(len(rs) - 1):
        # Midt i den lengste stillheten mellom siste ord i denne og første ord i neste.
        fra = int(ordliste[max(treff[i])][1] * 100)
        til = int(ordliste[min(treff[i + 1])][1] * 100) + 30
        funnet = pauser(rms, fra, til)
        midt = max(funnet)[1] if funnet else til - 32
        grenser.append(max(midt * VINDU, grenser[-1] + VINDU))
    grenser.append(len(a))
    return grenser


def kontroller(a, rs: list[dict], grenser: list[int]) -> list[tuple[float, str]]:
    """(avvik, hørt) per replikk. Flytter grenser som er satt på feil pause."""
    import numpy as np

    rms = np.array(
        [np.sqrt(np.mean(a[i : i + VINDU].astype(float) ** 2)) for i in range(0, len(a) - VINDU, VINDU)]
    )

    def lytt(i: int, fra: int, til: int) -> tuple[float, str]:
        hort = hor(trim(a[fra:til].tobytes()))
        return avvik(rs[i]['tekst'], hort), hort

    res = [lytt(i, grenser[i], grenser[i + 1]) for i in range(len(rs))]
    for i in range(len(rs) - 1):
        naa = res[i][0] + res[i + 1][0]
        if max(res[i][0], res[i + 1][0]) <= AVVIK_GRENSE:
            continue
        funnet = pauser(rms, grenser[i] // VINDU + 50, grenser[i + 2] // VINDU - 50)
        kandidater = sorted((p for p in funnet if p[0] >= 12), reverse=True)[:8]
        for _, midt in kandidater:
            g = midt * VINDU
            forste, andre = lytt(i, grenser[i], g), lytt(i + 1, g, grenser[i + 2])
            if forste[0] + andre[0] < naa:
                naa = forste[0] + andre[0]
                grenser[i + 1], res[i], res[i + 1] = g, forste, andre
    return res


# ---------- film ----------


def lag_film(nokkel: str, manus: dict, sjekk: bool) -> tuple[dict, bytes]:
    import numpy as np

    rs = replikker(manus)
    a = np.frombuffer(tts(filmtekst(rs)), dtype=np.int16)
    grenser = finn_grenser(a, rs, hor_ord(a.tobytes()))

    funn = []
    if sjekk:
        for i, (feil, hort) in enumerate(kontroller(a, rs, grenser)):
            if feil > AVVIK_GRENSE:
                funn.append({'indeks': i, 'tekst': rs[i]['tekst'], 'hort': hort, 'avvik': round(feil, 3)})
                print(f'  AVVIK {feil:.3f} replikk {i + 1}', flush=True)
        verst = max((f['avvik'] for f in funn), default=0)
        if verst > FORKAST_REPLIKK or len(funn) > FORKAST_ANDEL * len(rs):
            raise Forkastet(f'{len(funn)} av {len(rs)} replikker avviker, verste {verst}')

    # Første og siste hørbare sample i hver replikk, i opptaket slik det er.
    spenn = []
    for i in range(len(rs)):
        over = np.nonzero(np.abs(a[grenser[i] : grenser[i + 1]].astype(int)) > 400)[0]
        if len(over) == 0:
            raise Forkastet(f'replikk {i + 1} er stille')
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
        'kontrollert': sjekk,
        'replikker': tider,
        'avvik': funn,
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


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument('--film', help='bare denne filmen, f.eks. historie/industriell-revolusjon/titanic')
    p.add_argument('--tving', action='store_true', help='lag på nytt selv om lyden er oppdatert')
    p.add_argument('--bare-telle', action='store_true', help='skriv antall filmer som mangler lyd')
    p.add_argument('--uten-sjekk', action='store_true', help='hopp over Whisper-kontrollen')
    p.add_argument('--mappe', type=Path, help='lokal mappe i stedet for R2 (testing)')
    a = p.parse_args()

    lager = Mappe(a.mappe) if a.mappe else R2()
    oversikt = les_json(lager, 'filmer.json', {'filmer': {}})

    alle = finn_manus(MANUS)
    if a.film:
        alle = [(n, m) for n, m in alle if n == a.film]
        if not alle:
            sys.exit(f'Fant ikke manus for {a.film}')

    forkastet = les_json(lager, 'forkastet.json', {})

    def antall_forkast(n: str, avtrykk: str) -> int:
        f = forkastet.get(n, {})
        return f.get('antall', 0) if f.get('hash') == avtrykk else 0

    mangler = []
    for n, m in alle:
        avtrykk = fingeravtrykk(replikker(m))
        if a.tving or (
            oversikt['filmer'].get(n, {}).get('hash') != avtrykk
            and antall_forkast(n, avtrykk) < MAKS_FORKAST
        ):
            mangler.append((n, m))
    # Filmer uten lyd først, så de som bare har lyd fra en eldre stemme. Nye filmer før gamle.
    tid = lagt_til(MANUS)
    mangler.sort(key=lambda x: (
        x[0] in oversikt['filmer'],
        antall_forkast(x[0], fingeravtrykk(replikker(x[1]))),
        -tid.get(x[0], 0),
    ))

    if a.bare_telle:
        for n, _ in mangler:
            print(f'mangler: {n}', file=sys.stderr)
        print(len(mangler))
        return
    if not mangler:
        print('All filmlyd er oppdatert.')
        return

    for nr, (nokkel, manus) in enumerate(mangler):
        print(f'{nokkel}: {len(filmtekst(replikker(manus)))} tegn', flush=True)
        try:
            data, mp3 = lag_film(nokkel, manus, sjekk=not a.uten_sjekk)
        except KvoteBrukt:
            print(f'STOPP: døgnkvoten er brukt opp. {len(mangler) - nr} filmer venter til neste døgn.')
            break
        except Forkastet as e:
            avtrykk = fingeravtrykk(replikker(manus))
            antall = antall_forkast(nokkel, avtrykk) + 1
            forkastet[nokkel] = {'hash': avtrykk, 'antall': antall, 'grunn': str(e)}
            skriv_json(lager, 'forkastet.json', forkastet)
            print(f'  FORKASTET ({antall}. gang): {nokkel}: {e}', flush=True)
            continue

        # Rekkefølgen betyr noe: mp3 først, så tidsfila som peker på den. Da finnes det aldri
        # en tidsfil som peker på en mp3 som ikke er lastet opp ennå.
        mappe = f'film/{Path(nokkel).parent.as_posix()}'
        gammel = oversikt['filmer'].get(nokkel, {}).get('lyd')
        lager.skriv(f'{mappe}/{data["lyd"]}', mp3, 'audio/mpeg')
        skriv_json(lager, f'film/{nokkel}.json', data)
        oversikt['filmer'][nokkel] = {
            'hash': data['hash'],
            'lyd': data['lyd'],
            'varighet': data['varighet'],
            'laget': data['laget'],
            'avvik': len(data['avvik']),
        }
        skriv_json(lager, 'filmer.json', oversikt)
        if gammel and gammel != data['lyd']:
            lager.slett(f'{mappe}/{gammel}')
        print(f'  ferdig: {data["varighet"]:.0f} s, {len(data["avvik"])} avvik', flush=True)


if __name__ == '__main__':
    main()
