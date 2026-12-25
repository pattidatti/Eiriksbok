# Oppskriften på en artikkelfilm

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Du lager én hel film av én artikkel: eget manus, innspilt stemme, bilder, musikk, effekter og teksting. Køen gir deg artikkelen, og du velger stilen selv. Målet er at en 14-åring vil se den ferdig, og at filmen er så vakker at eieren vil vise den fram.

Les først: `storfilm/LESMEG.md` (motoren og det eieren har sagt), `storfilm/STILFILM.md` (slik blir den god, og sjekkene), `storfilm/stiler/STILER.md` og bildene i `stiler/referanser/`. Se også på koden til `filmer/klostrene/`, som er referansen for en hel film.

**Alt går av seg selv.** Du spør ingen, og hver kjøring ender med en film som er synlig på nettsiden, eller en rapport som sier nøyaktig hvor det stoppet.

## 0. Artikkel

Kjør køen fra en oppdatert `main`:

    git fetch origin main && git checkout -B arbeid origin/main
    node storfilm/motor/ko.mjs

**Dagens artikkel går alltid først**, også foran eierens egen kø. Den regnes som ny i tre døgn. Står det `ØNSKE:` på linja, er det eierens bestilling.

- **Ny artikkel:** velg et kort navn på filmen (bare a-z, 0-9 og bindestrek). Lag grenen `claude/storfilm-<film>` fra `origin/main`, skriv artikkelstien i `storfilm/filmer/<film>/kilde.txt` og push med en gang, så ingen andre økter tar den samme. Grenen og mappa må ha samme navn.
- **HALVFERDIG:** en tidligere kjøring stoppet. Hent grenen, flett inn `origin/main`, legg til linja `forsøk <n>` nederst i `kilde.txt`, og fortsett der den slapp. Les `RAPPORT.md` hvis den finnes, og se på siste kjøring i GitHub Actions.

Handler artikkelen om folkemord, overgrep eller død, skal filmen være rolig og verdig. Vis steder, ting og spor, ikke vold. Skyggeteater og akvarell passer. Dropp ikke artikkelen.

## 1. Manus

Les artikkelen i `public/content/`. Skriv `storfilm/filmer/<film>/manus.json`:

    {"tittel": "...", "kilde": "/fag/emne/artikkel", "scener": [{"id": "...", "kapittel": "to til fire ord", "replikker": [{"si": "...", "uttale": "bare når stemmen vil lese feil"}]}]}

- **350-550 ord.** Velg kjernen: ett spørsmål, én historie, de få tingene eleven skal huske. Resten står i artikkelen.
- Bare fakta fra artikkelen. Ingen nye tall eller påstander.
- Åpne med et bilde eleven kan se for seg. Noe skal stå på spill. Slutt med en tanke som blir igjen.
- Skriv for øret og for en 14-åring: korte setninger, vanlige ord, fagord forklart med en gang. Ingen tankestrek. Bokmål.
- **4-7 scener**, ikke flere. En scene er et sted vi blir værende. `kapittel` er navnet eleven ser i tidslinja på nettsiden.

Les manuset høyt for deg selv, og skriv det om minst én gang. Gå så gjennom det replikk for replikk mot artikkelen: hvert tall, navn og årstall, og hver «fordi», skal stå der. Push det. Actionen `Storfilm stemme` leser det inn på rundt fem minutter. Jobben måler om stemmen bytter klang underveis og prøver da én gang til. Blir den rød for «bytter klang», øker du `"opptak"` i `manus.json` med én og pusher. Ikke begynn på filmen med et slikt opptak: eieren hører det med en gang. Kvoten er ti opptak i døgnet for hele Eiriksbok: åtte til nye filmer og høyst to omtak. Et endret manus er også et omtak, så **push manuset bare når det er helt ferdig**. Sier jobben at dagens omtak er brukt, lar du filmen ligge halvferdig på grenen med en linje om det i `RAPPORT.md`; en senere kjøring øker `"opptak"` og fortsetter. Er kvoten brukt opp, blir jobben rød: tegn så lenge, og kjør jobben om igjen etter 08 UTC.

Hent tidene når jobben er grønn:

    python storfilm/motor/tidslinje.py storfilm/<film> <film>
    python storfilm/motor/pust.py <film> 3:4.0,8:3.5

`pust.py` legger pauser etter replikkene du velger. I pausene skal bildet gjøre noe som er verdt å se på.

## 2. Stil

**Kjent stil:** velg den som passer temaet best, og som de tre siste filmene ikke har brukt (`git log --oneline -8 origin/main -- src/features/film/video`, og les `RAPPORT.md` til dem). Bruk verktøyene, men tegn alt nytt til denne filmen.

**Mål farten før du bygger filmen.** Et bilde i 1080p skal ta under 6 sekunder uten skjermkort. Mål det tyngste bildet du planlegger: `UTEN_GPU=1 node storfilm/motor/render.mjs <film> film 0 1 prove.mp4 --n 1`, og del tida på 24. GitHub bruker tre til fire ganger så lang tid som skyøkta, så sikt mot under 1,5 sekunder her. Er det for tregt, gjør du tegningen enklere eller bytter stil.

**Tegnede stiler er det vanlige.** Ekte 3D (Three.js med lys og skygge) bare når stoffet virkelig trenger det, når ingen av de tre siste filmene var i 3D, og når farten holder. Stillehavet i 3D tok tre timer hos GitHub, Klostrene i glass rundt én.

**Ny stil:** høyst hver fjerde film, og når stoffet innbyr til det. Finn en billedverden som hører til stoffet: et håndverk, et materiale eller en kunstform fra tida og stedet. Den skal være tydelig ulik alle i biblioteket. Aldri tresnitt. Så prøver du den før du bygger filmen:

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

Alle portene skal være grønne før filmen kommer på nettsiden. Rendre en liten utgave av hele filmen først, kjør portene på den, og se på kontaktark tett over hver overgang. Portene ser ikke om filmen er god. Det må du.

## 5. Rendring

Se først at ingen annen film rendres. To samtidig deler på de samme maskinene, og begge blir trege:

    gh api "repos/pattidatti/eiriksbok/actions/workflows/storfilm.yml/runs?per_page=5" --jq '.workflow_runs[] | [.head_branch,.status,.conclusion] | @tsv'

Vent til den andre er ferdig. Skriv så `storfilm/filmer/<film>/rendre.json` og push:

    { "biter": 48, "n": 1, "plakat": 60 }

`plakat` er sekundet som blir startbildet i spilleren (filmkortet har egen miniatyr, se punkt 6): velg et tydelig og vakkert øyeblikk, gjerne med et menneske, og lite tekst. GitHub rendrer, legger alt i R2-bøtta `eiriksbok-film` under `<film>/` og kjører portene til slutt. Trenger du en ny rendring uten andre endringer i fila, øker du `"utgave"`.

Følg kjøringen til den er ferdig, uten å spørre oftere enn hvert femte minutt. Er den rød, retter du og pusher på nytt. Hent den ferdige videoen, og se på hele i tette kontaktark før du går videre. Sammenlign den så med bildene slik de blir i økta di:

    UTEN_GPU=1 python storfilm/motor/sammenlign.py <film>

Nettleseren hos GitHub kan la figurer fra én scene henge igjen i den neste, og portene ser det ikke. Er den rød, viser `avvik.png` hvor. I skyggeteater er feilen rettet i `leggLag`. Lager du egne lag på egne lerret, kaller du `merk()` fra `stiler/skygge.js` på dem.

## 6. Tittel, miniatyr og ut på nettsiden

**Tittelen** står alene på filmsiden, uten artikkelen ved siden av. En elev som aldri har hørt om emnet, skal skjønne hva filmen handler om. Skriv emnet først, så kolon og det mest spennende: «Røde Khmer: folkemordet i Kambodsja», «Stillehavets sjøfarere: veien uten kart». Ikke «År null» eller «Kartet inni hodet». Høyst rundt 50 tegn. Tittelen kan endres til slutt uten nytt opptak.

**Miniatyren** er bildet eleven ser før hen trykker, som på YouTube. Den skal gi lyst til å se filmen. Lag `storfilm/filmer/<film>/miniatyr.js` (se `ar-null`, `klostrene` og `stillehavet`, og `motor/miniatyr.js`), og kjør `UTEN_GPU=1 node storfilm/motor/render.mjs <film> miniatyr`.

- **Ett motiv, tett på:** helst et ansikt eller én ting med spenning i, og det fyller minst halve høyden. Ikke et landskap med små folk. Bruk et utsnitt av filmen, eller tegn motivet stort på nytt.
- **To til fire store ord** som vekker et spørsmål, og som ikke gjentar tittelen: «UTEN KART», «1 BOK = 1 ÅR». Ett av ordene i gult. Ordene er sanne og står i manuset med samme mening. Aldri lokk med noe filmen ikke gir.
- **Tydelig på avstand:** sterk kontrast, ordene på den rolige siden, og ikke noe viktig nederst til høyre, for der står lengden.
- Handler filmen om overgrep eller død, er miniatyren alvorlig: ingen vold, ingen utropstegn og ingen spøk.

Lag to ulike forslag, se på begge i 320 punkters bredde, og velg det du selv ville trykket på.

    node storfilm/motor/publiser.mjs <film>

Skriptet sjekker tittelen, miniatyren og at videoen kan spilles av, og skriver fila som gjør filmen synlig. **Kjør det bare når portene er grønne og du selv har sett på den ferdige filmen.**

Skriv `storfilm/filmer/<film>/RAPPORT.md`: valg av stil og hvorfor, tidsbruk, sekunder per bilde, resultatet av portene, hva du er fornøyd med, hva som ikke er bra nok, og hva du ikke fikk sjekket. Vær ærlig.

Flett inn `origin/main` i grenen, og sjekk med `git diff --stat origin/main` at du bare har endret filmens mappe under `storfilm/filmer/`, fila under `src/features/film/video/`, miniatyren `public/images/film/<film>.webp`, og eventuelt stilen din under `storfilm/stiler/`. Kom artikkelen fra eierens kø, merker du også linja i `docs/filmer/ideer.md` med `(ferdig: <dato>)`. Push, og lag en pull request:

    gh api repos/pattidatti/eiriksbok/pulls -f base=main -f head="claude/storfilm-<film>" -f title="film: <Tittel> (<fag>)" -f body="Film til <artikkelsti>. Spill av: https://bok.haaland.de/film/<artikkelsti>

    eiriksbok-daily-film"

Ordet `eiriksbok-daily-film` gjør at den merges av seg selv når Lint er grønn. Sjekk etter et kvarter at den ble det (`gh api repos/pattidatti/eiriksbok/pulls/<nr> --jq .merged`). Aldri `push --force`, og aldri push rett til `main`.

## 7. Rapport

Kommenter på issue #12: `## Film <dato>: <Tittel>`, lenke til filmen, stil, lengde, tid brukt, sekunder per bilde hos GitHub, og det du er minst fornøyd med. Ble filmen ikke ferdig, skriver du hva som stoppet den og hva neste kjøring må gjøre.
