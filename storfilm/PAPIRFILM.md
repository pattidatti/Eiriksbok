> **Historisk.** Oppdraget til den første papirfilmen. Dagens regler står i `FILMRUTINE.md`.

# Oppdrag: papirfilm laget helt i skyen

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Lag en prøvefilm på 73 sekunder i en ny stil: **en utbrettsbok av papir som forteller Åsatru**. Den skal være så flott at en 14-åring vil se resten.

Les `storfilm/LESMEG.md` først. Den sier hvordan motoren virker, hva eieren liker, og hva som har gått galt før.

## Slik skal det se ut

En gammel bok ligger åpen på et mørkt trebord i varmt lampelys. Når en side blas om, reiser en ny scene seg fra papiret.

- Figurene er flate, håndtegnede papirklipp med en lys kant rundt. De står i flere lag med luft mellom, og kaster ekte, myke skygger på laget bak.
- Få, rike farger: oker, rust, mosegrønt, dyp blå og kremhvitt. Tynne mørke streker, mønsterborder langs sidekanten og synlig papirfiber.
- Mennesker og guder har ansikt, skjegg, drakt og ting de holder. Flatt er meningen; slurvete er det ikke. Bruk tid på tegningene, det er de som bærer filmen.
- Bevegelsene er som i en mekanisk bok: figurer vippes opp, armer dreier om en splint, skyer glir i en slisse. Én ting om gangen, og rolig kamera.

Tegn alt selv i kode (SVG eller canvas til teksturer). Da er rettighetene klare, og figurene kan brukes på nytt.

## Innholdet

Manuset er rutinens eget og skal være ordrett: `src/features/film/manus/historie/vikingtiden/asatro.json`. Bruk replikk 0-5 (treet og tittelen) og 13-18 (gudene). Bildet viser det stemmen sier, akkurat når den sier det: Tor ved «Tor», Odin ved «Odin», Frøy og korn ved «Frøy». Sjekk drakter og gjenstander mot artikkelen og det du vet er riktig for vikingtiden. Ingen hjelmer med horn.

## Det du lager

1. `python storfilm/motor/tidslinje.py historie/vikingtiden/asatro asatro-papir 0-5,13-18`
2. `storfilm/motor/papir.js`: byggeklossene andre filmer kan bruke (bok, side som blar, papirklipp med kant og tykkelse, lag, splint, lys). Hold det som bare gjelder Åsatru utenfor.
3. `storfilm/filmer/asatro-papir/film.js` og `lyd.py` (egen musikk i norrøn stemning, papirlyder når sider blas og figurer reiser seg). Behold lydnivåene i `motor/lyd.py`.
4. `storfilm/rendre.json`: `{ "film": "asatro-papir", "stemme": "historie/vikingtiden", "biter": 16, "n": ... }`

Endre gjerne motoren hvis papiret trenger det, for eksempel enklere etterarbeid enn havet til Titanic. Titanic skal fortsatt virke.

## Sjekk før du rendrer alt

Se på bilder underveis med `UTEN_GPU=1 node storfilm/motor/render.mjs asatro-papir bilder ...`. Se på dem i full størrelse, ikke bare som små ruter, og se på flere bilder tett etter hverandre der noe beveger seg. Rett det som ikke er bra nok, og gjør det minst tre runder. Spør deg selv: er dette pent nok til å henge på veggen? Skjønner jeg hvem figurene er uten lyd? Ser siden ut som papir når den blas om?

Rendretid skal være under 4 sekunder per bilde i 1080p uten skjermkort. Mål det.

## Levering

Commit og push til grenen du er på (`claude/storfilm...`). Når `rendre.json` endres, rendrer GitHub filmen og legger den i R2 under `video/asatro-papir/`. Følg med på kjøringen, og rett og push igjen hvis den feiler. Vent til den er ferdig.

Ikke lag pull request, og ikke rør `main`, artikler eller andre filer utenfor `storfilm/`.

Skriv til slutt `storfilm/filmer/asatro-papir/RAPPORT.md` og push den: hvor lang tid du brukte, sekunder per bilde, hvor lenge GitHub rendret, hva du er fornøyd med, hva som ikke er bra nok, og hva som stoppet deg i skyøkta. Vær ærlig om det du ikke fikk sjekket. Skriv bokmål uten tankestrek.
