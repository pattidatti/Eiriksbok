# Oppskriften på en kanalvideo og på klipp

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Annenhver gang lager du én video til en av youtuber-kanalene på `/oving/filmer`, og annenhver gang to korte klipp til Tidsklipp. Rutinen går mandag, torsdag og søndag (matte og Øya har de andre dagene), og køen passer på at kanalene kommer på tur.

`storfilm/FILMRUTINE.md` er grunnoppskriften, og den gjelder også her. Denne fila sier bare hva som er annerledes. Der de er uenige, gjelder denne.

Les først: hele `docs/filmer/kanaler.md` (figurene og reglene), `storfilm/FILMRUTINE.md`, `storfilm/KONTROLL.md`, `storfilm/LESMEG.md`, `storfilm/STILFILM.md` og `storfilm/stiler/STILER.md`. Se så på prøveklippet til kanalen din, og på forrige video i kanalen hvis den finnes.

## 0. Kanal og idé

    git fetch origin main && git checkout -B arbeid origin/main
    node storfilm/motor/kanalko.mjs

Svarer køen `klipp`, går du til «Klipp» nederst. Ellers gir køen deg kanal, artikkel og tittel. **Du bytter aldri kanal.** Tittelen kan du gjøre bedre. Passer ikke artikkelen likevel, tar du neste idé i samme kanal og skriver hvorfor i rapporten.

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

**Stemmekvoten er hellig.** Eiriksbok har ti opptak i døgnet, og artikkelfilmene skal ha åtte. En kjøring her bruker ett: til kanalvideoen, eller delt mellom de to klippene. Det finnes ingen omtak her, så ikke øk `"opptak"` og ikke endre et manus som er lest inn. Push bare et ferdig manus.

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

Som punkt 5 til 7 i FILMRUTINE. Kanalvideoer har de samme kravene som alle andre filmer, også til bevegelse og tale. Følg `storfilm/KONTROLL.md` før noe går ut, også for klipp. Forskjellene:

- **Miniatyren er halve videoen.** Kanalvideoer har verten i nærbilde med et tydelig uttrykk, `klistremerke` med hvit kant og kanalens egne farger og skrift, så man kjenner igjen kanalen. Klipp skal se ut som det de later som de er: et talkshow, en mobilfilm, en nyhetssending.
- Artikkelfilmene går foran. Er en annen `Storfilm`-kjøring i gang, venter du til den er ferdig.
- `publiser.mjs` legger videoen på `/film/kanal/<kanal>/<film>`.
- Bare disse filene er endret: filmens mappe, `src/features/film/video/kanal/<kanal>/<film>.json`, `storfilm/stiler/<kanal>.js`, og ideer du har lagt til i `docs/filmer/kanaler.md`.
- Første video i kanalen: se at kanalen dukker opp i menyen på `/oving/filmer`, med bilde og riktig tekst.
- Pull requesten har tittelen `kanal: <Tittel> (<kanal>)`, og ordet `eiriksbok-daily-kanal` i teksten. Da merges den av seg selv når Lint er grønn.
- Rapporten på issue #12 heter `## Kanalvideo <dato>: <Tittel> (<kanal>)`.

## Klipp

YouTube er ikke bare kanaler. Det er alt mulig: talkshow, mobilfilm, utpakking, matlaging, værmelding, dårlige råd og folk som filmer noe de ikke skulle ha filmet. Tidsklipp er alt dette, fra alle tider. Et talkshow fra Egypt. Noen som filmet et vikingraid fra stranda. **Du finner på ideene selv.** Eksemplene er bare smaken, ikke en liste.

### Finn ideen

0. Se etter kommentarer fra eieren (`pattidatti`) på issue #12 med ordet «ønske» som ikke er laget ennå. De går foran.
1. Bla i `public/content` på tvers av fag og tidsaldre, ikke bare i kjent historie. KRLE, norsk, samfunnsfag og musikk teller like mye.
2. Skriv ti ideer på én linje hver: hva slags klipp, hvem som la det ut, hvor og når, og **hva eleven lærer**.
3. Velg de to beste. De skal være ulike i sjanger, fag og tid, og ulike de siste klippene i køen. En god idé får deg til å le eller undre deg bare av tittelen, og den faller sammen hvis du tar bort faget.
4. Skriv de åtte andre i rapporten. De kan brukes senere.

### Forbildene

Eieren kalte «Ordet som ble stoppet i passkontrollen» suverent. Les `storfilm/filmer/klipp-ordgrensa/manus.json` før du skriver. «Trollet ringte kundeservice» og «Ring nå! Øksa koster tre sekker salt» kalte han «amazing» (2026-12-27): les `klipp-eventyrlinja` og `klipp-tvbytte` også. Lær av oppskriften, men ikke lag en kopi. Det skal ikke bli passkontroll, klagetelefon eller TV-shop igjen.

- **To som vil hver sin ting.** Det er en krangel fra første replikk, ikke en forklaring.
- **Faget er våpenet i krangelen.** Lånordene er argumentene. Ingen stopper opp for å undervise.
- **Et kjent sted med en rar regel.** Alle vet hvordan en passkontroll virker, så eleven skjønner spillet med en gang.
- **Det snur.** Den som er skråsikker, blir tatt av sin egen regel (Herr Klok har et navn av to lånord, trollet ringer for tredje gang, og bakeren tar bare imot det han trenger).
- **Korte replikker**, mest under ti ord, og en siste vits etter at alt er løst.

Prøv manuset ditt mot disse fem før du bruker opptaket. Mangler krangelen eller vendingen, skriver du om.

### Krav

- **30 til 110 sekunder, og 60 til 230 ord.** Én idé, én ting å lære, og en slutt som sitter. Kortere er bedre.
- `manus.json` har `"format": "klipp"`, `"kanal": "klipp"`, `"kilde"`, `"beskrivelse"` og `"avsender"`: den oppdiktede personen eller kanalen som la det ut, for eksempel «Nilen i kveld». Portene bruker da grensene for klipp.
- `kanal.txt`: linje 1 `klipp`, linje 2 artikkelstien. Navnet på filmen begynner med `klipp-`. Ett klipp, én gren og én pull request.
- **Alltid med stemme.** Eieren så det første klippet uten stemme (Dørkameraet, 2026-12-25) og syntes det var kjedelig og litt forvirrende. Ikke bruk `"stum"` uten at han ber om det.
- **To stemmer** (vert og gjest) går i samme opptak: `"stemmer": {"vert": {"stemme": "Puck", "regi": "..."}, "gjest": {"stemme": "Kore", "regi": "..."}}`, og `"hvem": "vert"` på hver replikk. Høyst to som snakker, og de to klippene deler de samme stemmene (se «To klipp i ett opptak»). Velg stemmer kanalene ikke bruker, og bytt fra klipp til klipp. Regien er på engelsk og sier alltid `Norwegian` og `clear pronunciation`.
- `munn.py` måler hele opptaket. Bruk tallet bare på den som har replikken.
- Faktaene står i artikkelen. Vitsen kan være at noen tar feil, men da må klippet vise hva som er riktig.
- Virkelige personer sier bare ting artikkelen har dekning for. Er du i tvil, bruk en oppdiktet person: en kokk, en vaktmann, en kunde.
- **Aldri spøk med ofrene.** Folkemord, slaveri, terror, overgrep og nyere katastrofer blir ikke klipp. Krig og raid kan bli det, sett på avstand, uten blod og uten å gjøre vold kult.
- Ikke lag en kopi av et ekte program, en ekte kjendis eller en ekte logo.

### Bilde og lyd

- Stilen følger sjangeren. Talkshow har studio, faste kameraer og klipp mellom dem. En mobilfilm er én lang innstilling. **Hvert klipp ser ulikt ut fra det forrige.** Velg fra `storfilm/stiler/STILER.md`.
- Reglene fra punkt 2 og 3 gjelder: ingen 3D, rolig kamera og ingen hvite blink. En mobil i hånda kan svaie, men aldri riste.
- Pynten på skjermen (dato, seertall, kanalnavn) er liten og kort. Bare det som er morsomt eller lærer bort noe.
- Lyden hører til stedet: publikum i studio, bølger, gate. Musikk bare når sjangeren har det.

### To klipp i ett opptak

Kvoten teller forespørsler, ikke klipp. Derfor leses begge klippene inn samtidig, og hvert klipp bruker sin del av lydfila.

1. Skriv **begge** manusene ferdig på grenen til det første klippet: `storfilm/filmer/klipp-a/` og `storfilm/filmer/klipp-b/`. Skriv `"sammen": ["klipp-b"]` i `klipp-a/manus.json`, og ingenting i den andre.
2. Til sammen høyst **520 ord og to ulike stemmer**. Klippene deler stemmene, men får hver sin regi, så de høres ut som andre folk: en sur vakt i det ene, en ivrig selger i det andre. La gjerne den som var hovedperson i det første, være bifigur i det andre.
3. Push grenen til `klipp-a` én gang. `Storfilm stemme` leser inn begge. `python storfilm/motor/tidslinje.py storfilm/<film> <film>` virker som vanlig for hvert klipp.
4. Straks opptaket er klart, lager du grenen til det andre klippet, så det aldri blir borte: `git checkout -b claude/storfilm-klipp-b origin/main`, `git checkout origin/claude/storfilm-klipp-a -- storfilm/filmer/klipp-b`, commit og push. Stemmejobben ser at det alt er lest inn, og bruker ingen kvote.
5. Lag `klipp-a` helt ferdig, med pull request. Så gjør du `klipp-b` ferdig på sin gren. **Ikke endre replikkene, stemmene eller regien etter opptaket.** Da regnes manuset som nytt og vil ha et nytt opptak.
6. Rekker du bare det ene, er det greit. Skriv det i rapporten. Køen finner den halvferdige grenen neste gang.

### Til slutt

`rendre.json` kan ha `"biter": 16`. Rapporten på issue #12 heter `## Klipp <dato>: <Tittel>`.
