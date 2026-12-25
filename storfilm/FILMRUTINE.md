# Oppskriften på en artikkelfilm

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Du lager én hel film av én artikkel: eget manus, innspilt stemme, bilder, musikk, effekter og teksting. Startmeldingen sier hvilken artikkel, film-id og gren du har, og om stilen er kjent eller ny. Målet er at en 14-åring vil se den ferdig, og at filmen er så vakker at eieren vil vise den fram.

Les først: `storfilm/LESMEG.md` (motoren og det eieren har sagt), `storfilm/STILFILM.md` (slik blir den god, og sjekkene), `storfilm/stiler/STILER.md` og bildene i `stiler/referanser/`.

## 0. Artikkel

Har startmeldingen ikke gitt deg en artikkel, tar du den første i køen:

    node storfilm/motor/ko.mjs

**Dagens artikkel går alltid først**, også foran eierens egen kø. Den regnes som ny i tre døgn, så en kjøring som feiler, ikke gjør at den blir glemt. Se `ko.mjs` for resten av rekkefølgen. Står det `ØNSKE:` på linja, er det eierens bestilling.

Ta artikkelen før du gjør noe annet, så ingen andre økter lager den samme: lag grenen `claude/storfilm-<film>`, skriv artikkelstien i `storfilm/filmer/<film>/kilde.txt` og push.

## 1. Manus

Les artikkelen i `public/content/`. Skriv `storfilm/filmer/<film>/manus.json`:

    {"tittel": "...", "kilde": "/fag/emne/artikkel", "scener": [{"id": "...", "replikker": [{"si": "...", "uttale": "bare når stemmen vil lese feil"}]}]}

- **350-550 ord.** Velg kjernen: ett spørsmål, én historie, de få tingene eleven skal huske. Resten står i artikkelen.
- Bare fakta fra artikkelen. Ingen nye tall eller påstander.
- Åpne med et bilde eleven kan se for seg. Noe skal stå på spill. Slutt med en tanke som blir igjen.
- Skriv for øret og for en 14-åring: korte setninger, vanlige ord, fagord forklart med en gang. Ingen tankestrek. Bokmål.
- **4-7 scener**, ikke flere. En scene er et sted vi blir værende.

Les manuset høyt for deg selv, og skriv det om minst én gang. Push det. Actionen `Storfilm stemme` leser det inn på rundt fem minutter. Jobben måler om stemmen bytter klang underveis og prøver da én gang til. Blir den rød for «bytter klang», øker du `"opptak"` i `manus.json` med én og pusher. Ikke begynn på filmen med et slikt opptak: eieren hører det med en gang. Kvoten er ti opptak i døgnet for hele Eiriksbok, så **push manuset bare når det er helt ferdig**. Er kvoten brukt opp, blir jobben rød: tegn så lenge, og kjør jobben om igjen etter 08 UTC.

Hent tidene når jobben er grønn:

    python storfilm/motor/tidslinje.py storfilm/<film> <film>
    python storfilm/motor/pust.py <film> 3:4.0,8:3.5

`pust.py` legger pauser etter replikkene du velger. I pausene skal bildet gjøre noe som er verdt å se på.

## 2. Stil

**Kjent stil:** velg den som passer temaet best, og som de siste filmene ikke har brukt. Bruk verktøyene, men tegn alt nytt til denne filmen.

**Ny stil:** finn en billedverden som hører til stoffet: et håndverk, et materiale eller en kunstform fra tida og stedet. Den skal være tydelig ulik alle i biblioteket. Aldri tresnitt. Så prøver du den før du bygger filmen:

1. Lag tre stillbilder i full størrelse: et landskap, et nærbilde av et menneske og et bilde der noe skjer. Lag også ti sekunder bevegelse.
2. Legg dem ved siden av bildene i `stiler/referanser/`. Er de minst like gode? Ser figurene ut som mennesker? Ser materialet ekte ut?
3. Er svaret nei, prøv en gang til. Er det fortsatt nei, bruk en kjent stil. Det er ingen skam, men en middels film er det.

Legg verktøyene for en ny stil i `stiler/<stil>.js`, et ark med seks bilder i `stiler/referanser/<film>.jpg` og en linje med status «prøve» i `STILER.md`.

## 3. Film

Skriv en plan først: hva ser vi i hver scene, hva skjer i bildet mens stemmen snakker, og hvordan blir den ene scenen til den neste.

- **Bli i verden.** Scener glir over i hverandre inne i bildet: kameraet flytter seg, noe vokser og blir til det neste, dagen blir natt. Aldri hvitt blink. Aldri fade til svart før helt til slutt.
- **Kameraet vet hvor det skal.** Enten står det helt stille, eller så er det på vei til noe seeren skal se. Aldri en liten bevegelse én vei og så en stor en annen vei: eieren kalte det «usikkert». La tingene i bildet leve mens kameraet hviler. Begynn bevegelsen i en pause eller når replikken nevner det nye, og bruk én bevegelse per mål. Tegnede filmer bruker `kamera()` i `motor/kamera.js`, som varsler «Kamera nøler» med tidspunkt når du rendrer. Rett alle varsler før full rendring; `rolig()` gjør nølingene om til ro.
- **Lange innstillinger**, minst ti sekunder i snitt. Det er figurene og tingene som gir liv, ikke klippingen.
- **Én ting i fokus om gangen**, og ro nok til å se den.
- Overflater og materialer skal stå i ro. Bare det som beveger seg, skal endre seg.

Lyden lages i `lyd.py` slik STILFILM.md sier. Behold nivåene.

## 4. Porter

    python storfilm/motor/porter.py <film>               # manus og tidslinje
    python storfilm/motor/porter.py <film> <video.mp4>   # også klipp, svart, hvitt og stillstand

Alle portene skal være grønne før du leverer. Rendre en liten utgave av hele filmen først, kjør portene på den, og se på kontaktark tett over hver overgang. Portene ser ikke om filmen er god. Det må du.

## 5. Levering

Sett `storfilm/rendre.json` til `{ "film": "<film>", "stemme": "storfilm", "biter": 48, "n": 1 }` og push til grenen din. GitHub rendrer, legger videoen i R2 under `video/<film>/` og kjører portene til slutt. Følg kjøringen til den er ferdig, og rett til den er grønn. Ingen pull request, og ikke rør `main`.

Skriv `storfilm/filmer/<film>/RAPPORT.md` og push den: valg av stil og hvorfor, tidsbruk, sekunder per bilde, resultatet av portene, hva du er fornøyd med, hva som ikke er bra nok, og hva du ikke fikk sjekket. Vær ærlig.
