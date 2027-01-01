# Saken - forslag til ny form på læringsstiene

Prøveversjon på `/test/saken`. Koden ligger i `src/features/saken/`. Ingen av de vanlige stiene er endret.

## Regelen

**Gjør først. Forklar etterpå. Les for å løse saken.**

Stien stiller ett spørsmål, for eksempel «Hvem drepte republikken?». Hvert stopp gir et spor, og på
slutten bruker eleven sporene til å svare. Spørsmålet er den røde tråden gjennom artiklene.

Formen kommer fra øvelsene i Feltherren: én ny ting om gangen, nesten ingen tekst før eleven har
prøvd, svar fra selve verdenen, én setning om hva som skjedde, og til slutt et slag der alt brukes.

## Et stopp

| Skjerm (`type`) | Hva eleven gjør | Tekst |
|---|---|---|
| `scene` | Ser hvor og når | Maks tre korte setninger |
| `lab` | Prøver selv. Kan også være et mikrospill vi har | Én setning med oppgaven |
| `valg` | Velger, og ser følgen | Spørsmål og tre svar |
| `bruk` | Bruker et spor fra før | Spørsmål |
| `laert` | Får forklaringen og et nytt spor | Én setning, og to om hva som skjedde på ekte |
| `vitne` | Leser, hører eller ser film, og trykker på setningen som er beviset | 5-6 setninger fra artikkelen |

Rekkefølgen kan variere, men labben eller valget kommer alltid før forklaringen.

## Slutten

Dominoen (hva førte til hva?), den skyldige (eleven velger), motstanderen (eleven svarer med et spor)
og dommen med egne ord. Eleven sier den høyt eller skriver den. Det er den eneste skriveoppgaven.

## Regler

- Et galt svar låser ingenting. Det gir et hint, og eleven prøver igjen.
- Hele artikkelen er alltid ett trykk unna, for dem som vil lese mer.
- Alt innhold ligger i én datafil (`romerriket.ts`). Bare labbene er egen kode.
- `saken.test.ts` sjekker at hvert spor deles ut før det brukes, og at alle bilder og artikler finnes.

## Mangler før den kan brukes i en klasse

- Kobling til XP, Min læring og lærerens presentasjon.
- Innspilt stemme. «Hør teksten» bruker stemmen i nettleseren.
