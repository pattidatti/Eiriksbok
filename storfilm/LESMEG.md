# Storfilm: ferdigrendrede artikkelfilmer

Målet: innholdet fra filmrutinen med bilde, musikk og lyd på kinonivå, ferdig som video.
Titanic (7:32) er referansen. Den er laget i skyen uten skjermkort og ligger i R2, aldri i git.

## Hva eieren har sagt

- Den første filmen (`titanic/`, eget stemningsmanus) var «kjedelig, men utførelsen var ekstremt god». Manuset i rutinens filmer er «svært bra». Fra 24. desember 2026 skrives det likevel nye manus på 350-550 ord, fordi filmer på sju minutter ble slitsomme (se `FILMRUTINE.md`).
- Den hele Roller-filmen hadde «svært god» kvalitet, men så mye klipping at eieren ble sliten. Hvite blink og fade til svart mellom scener er det mest irriterende. Åsatru var mest behagelig, fordi vi blir i én scene der ting skjer.
- Leire var «skamnice», men en overflate som endrer seg i hvert bilde, ser kornete ut. La overflaten stå i ro.
- Filmene skal rendres i skyen, ikke på eierens maskin.
- Teksting er et krav. Den ligger i et eget felt under bildet, så den aldri dekker noe.
- Musikk og effekter var for høye i forhold til stemmen, to ganger på rad. Se nivåene under.
- Rolig kamera, og én ting i fokus om gangen.
- Video skal ikke ligge på GitHub.

## Slik henger det sammen

| Sted | Hva |
|---|---|
| `motor/kjerne.js` | lys, vann, himmel, tåke og etterarbeid (Three.js) |
| `motor/modeller.js`, `scener.js`, `klipperom.js` | skip, folk, rom, kart og toninger som kan gjenbrukes |
| `motor/papir.js` | utbrettsbok: bok, side som blar, papirklipp med kant og tykkelse, slisse, splint, lampelys. Brukes av `asatro-papir` |
| `motor/papirtegning.js` | tegneverktøy for papirklipp i SVG: strek, border, hår, blader, runer, ujevn håndstrek |
| `motor/render.mjs` | tar ett og ett bilde i en usynlig nettleser og sender dem til ffmpeg |
| `motor/lyd.py` | orkester, effekter, stemme og miks |
| `motor/teksting.py`, `monter.py` | teksting, og sammensetting til én ferdig fil |
| `motor/ko.mjs` | den ene køen: dagens artikkel først, så resten |
| `motor/stemme.py` | leser inn nye manus i skyen (`storfilm-stemme.yml`) |
| `motor/porter.py` | målbare krav til lengde, tale, pauser, bevegelse, klipp og svarte eller hvite bilder. Like for alle filmene, se `KONTROLL.md` |
| `motor/render_bl.py`, `stiler/bl.py` | Blender-filmer, også uten skjermkort |
| `motor/publiser.mjs` | gjør en ferdig film synlig på nettsiden (`src/features/film/video/`), etter å ha sjekket at videoen kan spilles av |
| `motor/sammenlign.py` | finner feil som bare oppstår når GitHub rendrer |
| `motor/plan.py`, `kontroll.py` | deler filmen i biter til skyen, og leter etter hopp mellom bilder |
| `filmer/<film>/film.js`, `lyd.py`, `data/` | det som er eget for hver film: klipp, partitur, tidslinje |
| `titanic/` | den første filmen, beholdt som den var |

Tidene i `data/tidslinje.json` kommer fra den innspilte stemmen. Bilde, musikk og teksting henger på replikkene, ikke på faste sekunder.
Hvert bilde er snittet av 10 delbilder. Det gir myke kanter, bevegelsesuskarphet og dybde.

På nettsiden spilles videoen av `src/features/film/VideoSpiller.tsx` på `/film/<artikkelsti>`. Har artikkelen også en gammel film (manus som tegnes i nettleseren), vises videoen, og den gamle er reserve hvis videoen ikke kan lastes. Døra inn til R2 er `cloudflare/lyd-worker/`.

## Lage og se på en film

Kjøres fra `storfilm/`. `FFMPEG` peker på ffmpeg, for eksempel den som følger med `imageio-ffmpeg`.

    node motor/render.mjs titanic bilder 40,96,240 --ut ark.png
    node motor/render.mjs titanic film 0 10 000.mp4
    python filmer/titanic/lyd.py stemme.mp3 mg.sf2 miks.wav
    python motor/monter.py titanic <bitmappe> miks.wav <utmappe>

I skyen: endre `filmer/<film>/rendre.json` og push til grenen `claude/storfilm-<film>`. Da kjører `.github/workflows/storfilm.yml` og laster opp til den egne bøtta `eiriksbok-film/<film>/` i R2: `film.mp4` (én fil i full HD, rundt 90 MB), `tekst.vtt` og `plakat.jpg` (miniatyrbildet, laget av `filmer/<film>/miniatyr.js`).
Er bare lyden endret, holder det å bytte lydsporet: skriv filmene i `storfilm/lydbytte.txt`, push til `claude/lydbytte-<navn>`, og kjør `publiser.mjs` for hver etterpå. `motor/lydbytte.py` stopper hvis bildet, musikken eller stemmen ikke er den samme.
Biter som går over tida, kan rendres alene med `gjenbruk` i `rendre.json` (kjøringen de ferdige ligger i, hvilke som mangler, og hvor mange deler hver skal deles i).

## Lydnivåer

Står i `NIVÅ` i `motor/lyd.py`, i dB. De kan overstyres for én film i `miks(..., musikk=-6)` eller med miljøvariabel (`MUSIKK=-6`).

| | Grunnivå | Ekstra demping mens fortelleren snakker |
|---|---|---|
| Stemme | 0 | |
| Musikk | -4 | -12 |
| Effekter | -4 | -9 |

Det gir musikk 19,7 dB og effekter 22,2 dB under stemmen i Titanic. Skriptet skriver ut begge tallene.
Tidligere forsøk: 8,8 / 11,9 dB og 14,4 / 16,8 dB. Eieren syntes begge var for høye.
Endres bare lyden, trenger ikke bildene rendres på nytt: legg ny lyd på den ferdige fila med `-c:v copy`.

## Målt

- I skyen (4 kjerner, uten skjermkort): rundt 20 sekunder per bilde i 1080p, noen over 40. Hele Titanic er 10 853 bilder og tar fem til seks timer med 16 maskiner samtidig.
- 9 av 48 biter gikk over grensen på 150 minutter i første kjøring. Bruk mange små biter (128 er standard).
- Filstørrelse: 1080p 225 MB, 720p 62 MB.
- `SendUserFile` tar høyst 30 MB. Lag en liten utgave til gjennomsyn.

## Lært

- Flater i nesten samme høyde blinker. Løft den ene tydelig (kaien måtte 0,6 opp over vannet).
- Stillbilder avslører ikke dårlige toninger og hopp. Kjør `kontroll.py` på hele filmen.
- Sjekk talen med Whisper mot manuset etter miksing. Den finner replikker som drukner, men sier ikke om balansen er god.
- Stopp musikken helt når det verste skjer. Stillheten når skipet forsvinner, er sterkere enn noen tone.

## Kjente svakheter

- Menneskene er enkle og dukkeaktige på nært hold.
- Gjenspeilingene under søylene og de 31 nordmennene er litt skjeve i skyutgaven, men rette på skjermkort. Årsaken er ikke funnet.
- Alt er modellert i kode. Det gir få detaljer per arbeidstime, og er grunnen til at vi undersøker Blender og andre løsninger.
