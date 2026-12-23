# Titanic: Hvert lys er ett menneske

Ferdigrendret film (4 min 32 s, 1080p, 24 b/s). Hvert av de 2206 lysene er ett menneske om bord.
Tallene er fra artikkelen `historie/industriell-revolusjon/titanic`.

| Fil | Hva |
|---|---|
| `replikker.json`, `tidslinje.json` | det stemmen sier, og når |
| `kjerne.js` | lys, vann, himmel og etterarbeid (Three.js, 10 delbilder per bilde) |
| `modeller.js` | skipet, isfjellet, livbåtene, ferja |
| `film.js` | klippene, kameraet og teksten i bildet |
| `lyd/stemme.py`, `klipp.py`, `miks.py`, `sjekk.py` | Gemini-stemme, oppdeling, musikk og effekter, Whisper-kontroll |

    node render.mjs bilder 40,71,95      # kontaktark i ut/ark.png
    ./alt.sh                             # hele filmen i 14 biter (slett en bit for å lage den på nytt)
    .venv/bin/python lyd/miks.py && .venv/bin/python monter.py

Musikken spilles med MuseScore General (MIT), lagt i `lyd/kilder/mg.sf2` (ikke i git).

Er bare teksten endret: slett `ut/tekst/`, kjør `./tekstbiter.sh` og så `monter.py`. Det går mye raskere enn å rendre alt.
