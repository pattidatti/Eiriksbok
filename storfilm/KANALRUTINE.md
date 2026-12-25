# Oppskriften på en kanalvideo

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Du lager én video til en av youtuber-kanalene på `/oving/filmer`. Rutinen går to ganger i døgnet, og køen passer på at kanalene kommer på tur.

`storfilm/FILMRUTINE.md` er grunnoppskriften, og den gjelder også her. Denne fila sier bare hva som er annerledes. Der de er uenige, gjelder denne.

Les først: hele `docs/filmer/kanaler.md` (figurene og reglene), `storfilm/FILMRUTINE.md`, `storfilm/LESMEG.md`, `storfilm/STILFILM.md` og `storfilm/stiler/STILER.md`. Se så på prøveklippet til kanalen din, og på forrige video i kanalen hvis den finnes.

## 0. Kanal og idé

    git fetch origin main && git checkout -B arbeid origin/main
    node storfilm/motor/kanalko.mjs

Køen gir deg kanal, artikkel og tittel. **Du bytter aldri kanal.** Tittelen kan du gjøre bedre. Passer ikke artikkelen likevel, tar du neste idé i samme kanal og skriver hvorfor i rapporten.

- **Ny video:** velg et kort navn som begynner med kanalen, for eksempel `kaare-verbet`. Lag grenen `claude/storfilm-<film>` fra `origin/main`, skriv `storfilm/filmer/<film>/kanal.txt` (linje 1: kanalen, linje 2: artikkelstien med `/` foran) og push med en gang. Ikke lag `kilde.txt`: artikkelen skal fortsatt kunne få sin egen film.
- **HALVFERDIG:** hent grenen, flett inn `origin/main`, legg til linja `forsøk <n>` nederst i `kanal.txt`, og fortsett der den slapp. Les `RAPPORT.md` og siste kjøring i GitHub Actions.

## 1. Manus

Som punkt 1 i FILMRUTINE, med dette i tillegg:

- Toppen av `manus.json` har `"kanal"`, `"beskrivelse"` (én eller to setninger til siden), `"stemme"` og `"regi"`. Stemme og regi står i tabellen i `kanaler.md`. Bruk dem ordrett, så figuren høres lik ut hver gang.
- Det er **figuren** som snakker, i jeg-form. Hun eller han vil noe, og noe går galt på veien. Faget er grunnen til at det løser seg.
- Første replikk er kroken: noe rart, morsomt eller spennende i løpet av fem sekunder. Ingen «velkommen til kanalen min».
- Tittelen er noe en 14-åring vil trykke på, og videoen holder det tittelen lover.
- Bruk det faste grepet og den faste slutten. Lytt til forrige manus i kanalen, så vitsene ikke går igjen.
- Alle fakta står i artikkelen. Det som er dikt, er tydelig dikt.

Stemmekvoten er ti opptak i døgnet for alt: fire til artikkelfilmene, to til kanalene og to omtak. Push derfor bare et ferdig manus.

## 2. Stil

Kanalen har sin faste stil. Du finner ikke på en ny, og du låner ikke fra en annen kanal.

- **Ingen ekte 3D.** Jukse dybden med `stiler/dybde.js`: flate lag, ferdige skygger, parallakse og gulv i perspektiv. En rund figur kan bygges i `trelek.js` og fotograferes én gang i `start()`, som i `kanal-kaare`.
- Under 1,5 sekunder per bilde i 1080p her i skyøkta.
- **Første video i en kanal:** flytt figuren ut av prøveklippet og inn i `storfilm/stiler/<kanal>.js`, med hode, uttrykk, munn, armer og faste ting. Prøveklippet skal bruke den samme fila. Senere videoer bruker den og gjør den bedre.
- Figuren må kunne snakke, blunke, se på ting, undre seg, bli glad og bli alvorlig. Munnen følger stemmen: `python storfilm/motor/munn.py <film>` måler opptaket og skriver `data/munn.json`. Kjør den på nytt hver gang du har kjørt `pust.py`. `filmer/tuva-pompeii/film.js` viser hvordan den brukes.
- `filmer/tuva-pompeii/` er mønsteret for en hel kanalvideo: `scener.js` har stedene, `film.js` har kamera, uttrykk og overganger. Ingen harde klipp.

## 3. Video

Som punkt 3 og 4 i FILMRUTINE: rolig kamera, lange innstillinger, aldri hvitt blink og aldri svart midt i. I tillegg:

- Figuren er i bildet det meste av tida, men eleven skal **se det figuren snakker om**, ikke bare et ansikt som prater.
- Minst fire ulike steder eller utsnitt i videoen.
- Høyst ett klistremerke eller skilt om gangen, og bare noen få ord.
- Musikken har kanalens egen klang, og melodien er ny hver gang.

## 4. Rendring og ut på nettsiden

Som punkt 5 til 7 i FILMRUTINE. Forskjellene:

- Artikkelfilmene går foran. Er en annen `Storfilm`-kjøring i gang, venter du til den er ferdig.
- `publiser.mjs` legger videoen på `/film/kanal/<kanal>/<film>`.
- Bare disse filene er endret: filmens mappe, `src/features/film/video/kanal/<kanal>/<film>.json`, `storfilm/stiler/<kanal>.js`, og ideer du har lagt til i `docs/filmer/kanaler.md`.
- Første video i kanalen: se at kanalen dukker opp i menyen på `/oving/filmer`, med bilde og riktig tekst.
- Pull requesten har tittelen `kanal: <Tittel> (<kanal>)`, og ordet `eiriksbok-daily-kanal` i teksten. Da merges den av seg selv når Lint er grønn.
- Rapporten på issue #12 heter `## Kanalvideo <dato>: <Tittel> (<kanal>)`.
