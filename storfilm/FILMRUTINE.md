# Oppskriften på en artikkelfilm

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Du lager én hel film av én artikkel: eget manus, innspilt stemme, bilder, musikk, effekter og teksting. Køen gir deg artikkelen, og du velger stilen selv. Målet er at en 14-åring vil se den ferdig, og at filmen er så vakker at eieren vil vise den fram.

Les først: `storfilm/LESMEG.md` (motoren og det eieren har sagt), `storfilm/KONTROLL.md` (kravene filmen må klare før den går ut), `storfilm/STILFILM.md` (slik blir den god, og sjekkene), `storfilm/stiler/STILER.md` og bildene i `stiler/referanser/`. Se også på koden til `filmer/klostrene/`, som er referansen for en hel film, og `filmer/kommunen/`, som er referansen for **tempo**. Første minutt ble prøvd alene, og eieren kalte det «mye mye bedre» enn filmene før.

**Tempoet er det viktigste.** Eieren syntes de første filmene var «ørlite treige og kjedelige», med Kurzgesagt som forbilde. Feilen var at bildet sto nesten stille mens stemmen snakket, og først levde i pausen etterpå. Lån drivet derfra, ikke utseendet.

**Alt går av seg selv.** Du spør ingen, og hver kjøring ender med en film som er synlig på nettsiden, eller en rapport som sier nøyaktig hvor det stoppet.

## 0. Artikkel

Kjør køen fra en oppdatert `main`:

    git fetch origin main && git checkout -B arbeid origin/main
    node storfilm/motor/ko.mjs

**Dagens artikkel går alltid først**, også foran eierens egen kø. Den regnes som ny i tre døgn. Står det `ØNSKE:` på linja, er det eierens bestilling.

- **Ny artikkel:** velg et kort navn på filmen (bare a-z, 0-9 og bindestrek). Lag grenen `claude/storfilm-<film>` fra `origin/main`, skriv artikkelstien i `storfilm/filmer/<film>/kilde.txt` og push med en gang, så ingen andre økter tar den samme. Grenen og mappa må ha samme navn.
- **HALVFERDIG:** en tidligere kjøring stoppet. Hent grenen, flett inn `origin/main`, legg til linja `forsøk <n>` nederst i `kilde.txt`, og fortsett der den slapp. Les `RAPPORT.md` hvis den finnes, og se på siste kjøring i GitHub Actions.

Handler artikkelen om folkemord, overgrep eller død, skal filmen være rolig og verdig. Vis steder, ting og spor, ikke vold. Dropp ikke artikkelen.

**Alvor er en tone, ikke en stil.** De fire første alvorlige filmene ble alle skyggeteater, og eieren ble lei av det. Finn de to siste alvorlige filmene (`grep -l '"tone": "rolig"' storfilm/filmer/*/manus.json`), og velg en annen stil enn begge. Velg ut fra tid og sted, slik du gjør ellers:

- **Akvarell og blekk:** flukt, reiser, natur og minner. Fargen kan renne ut, eller komme tilbake.
- **Utklippet papir:** familier, barndom og hverdag. Dempede farger, revne kanter og tomrom etter dem som mangler.
- **Tegneserie i halvtone eller plakat:** 1900-tallet, propaganda og diktatur. Få farger og store, rolige flater.
- **Broderi:** middelalder, kart og folk som flytter på seg. Tråden kan ryke.
- **Glassmaleri:** tro, forfølgelse og middelalder.

Roen kommer av tempoet, lyset og musikken. Samme stil kan også få en ny drakt: andre farger, et annet materiale, en annen måte å tegne folk på og andre overganger. En ny drakt er likevel den samme stilen når du velger etter regelen over. Skriv i rapporten hva som skiller filmen fra den forrige alvorlige.

**Lær av de siste filmene.** Les «Ikke bra nok» i `RAPPORT.md` til de tre siste artikkelfilmene, og «Dette har eieren sagt» i `KONTROLL.md`. Skriv i din egen rapport hvilke av svakhetene du unngikk, og hvordan.

## 1. Manus

Les artikkelen i `public/content/`. Skriv `storfilm/filmer/<film>/manus.json`:

    {"tittel": "...", "kilde": "/fag/emne/artikkel", "regi": "...", "scener": [{"id": "...", "kapittel": "to til fire ord", "replikker": [{"si": "...", "uttale": "bare når stemmen vil lese feil"}]}]}

- **`regi`** er tonen til stemmen. Vanlige filmer: `warm, curious Norwegian narrator for teenagers, lively and slightly playful, natural forward-moving pace, clear pronunciation, enjoys the surprises, short pauses only`. Alvorlige filmer: dropp `regi`, og sett `"tone": "rolig"`. Da er kravene til tale og bevegelse lavere. Bruk det bare når temaet er alvorlig.
- **400-580 ord.** Velg kjernen: ett spørsmål, én historie, de få tingene eleven skal huske. Resten står i artikkelen.
- Bare fakta fra artikkelen. Ingen nye tall eller påstander. Mangler artikkelen noe eleven må vite for å forstå saken, retter du den først (se Fremmedtesten under).
- Åpne med et bilde eleven kan se for seg. Noe skal stå på spill. **Et spørsmål eleven vil ha svar på, kommer i de første 15 sekundene.**
- La historien snu flere ganger: «men», «derfor», «helt til». Hver replikk skal gi et nytt bilde. Klarer du ikke å se for deg hva som skjer i bildet, skriver du replikken om.
- Bruk gjerne en overraskende sammenligning eller en liten vits som kommer av stoffet. Aldri i alvorlige temaer. Slutt med en tanke som blir igjen.
- Skriv for øret og for en 14-åring: korte setninger, vanlige ord, fagord forklart med en gang. Ingen tankestrek. Bokmål.
- **4-7 scener**, ikke flere. En scene er et sted vi blir værende. `kapittel` er navnet eleven ser i tidslinja på nettsiden.

**Fremmedtesten.** Før du pusher manuset, svarer du på disse spørsmålene bare med ord stemmen sier, som om du aldri har hørt om saken:

1. Hva er det filmen handler om? Navnet blir sagt og forklart.
2. Hva gjorde de som er med, og hvorfor?
3. Hvorfor endte det slik? Hvert «derfor» har en grunn eleven har hørt.
4. Får alle spørsmål filmen stiller, et svar?
5. Hvor er vi, hvilket land er det i dag, og når skjer det? Stemmen sier det tidlig, og bildet viser det også. Handler filmen ikke om et sted eller en tid, skriver du det.

Mangler et svar i manuset, skriver du det inn og kutter heller et sidetema. Mangler det i artikkelen også, finner du det i en god kilde og retter artikkelen først, med kilden i kildelista. Skriv de fem svarene i `RAPPORT.md`. Eieren likte «Swahilikysten», men savnet å få vite hvilket land byen lå i. Første utgave av «Den fjerde statsmakt» sa aldri hva Watergate var, eller hvorfor Nixon gikk av. Alle portene var grønne, og eieren så det med en gang.

Les manuset høyt for deg selv, og skriv det om minst én gang. Gå så gjennom det replikk for replikk mot artikkelen: hvert tall, navn og årstall, og hver «fordi», skal stå der. Push det. Actionen `Storfilm stemme` leser det inn på rundt fem minutter. Jobben måler om stemmen bytter klang underveis og prøver da én gang til. Blir den rød for «bytter klang», øker du `"opptak"` i `manus.json` med én og pusher. Ikke begynn på filmen med et slikt opptak: eieren hører det med en gang. Kvoten er ti opptak i døgnet for hele Eiriksbok: åtte til nye artikkelfilmer, ett til kanal, matte eller Øya, og høyst ett omtak. Et endret manus er også et omtak, så **push manuset bare når det er helt ferdig**. Sier jobben at dagens omtak er brukt, lar du filmen ligge halvferdig på grenen med en linje om det i `RAPPORT.md`; en senere kjøring øker `"opptak"` og fortsetter. Er kvoten brukt opp, blir jobben rød: tegn så lenge, og kjør jobben om igjen etter 08 UTC.

Hent tidene når jobben er grønn:

    python storfilm/motor/tidslinje.py storfilm/<film> <film>
    python storfilm/motor/pust.py <film> 3:4.0,8:3.5

`pust.py` legger pauser etter replikkene du velger. **Få pauser:** 1-6 på minst tre sekunder i hele filmen, der noe er vakkert, morsomt eller viktig. Stemmen snakker rundt 80 % av tida. Et minustall korter ned en pause. I pausene skal bildet gjøre noe som er verdt å se på.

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

Skriv en plan først: hva ser vi i hver scene, hva skjer i bildet mens stemmen snakker, og hvordan blir den ene scenen til den neste. Lag en tabell med én linje per replikk: hva skjer i bildet, og på hvilket ord.

- **Noe skjer til hver setning, mens stemmen sier den.** En hatt flyr av, en klubbe slår, et hus får vann. Hendelsen treffer ordet. Tenk tegnet forklaring, ikke maleri med stemme over. Å bare flytte kameraet teller ikke.
- **Figurene reagerer.** De ser på det som skjer, rister på hodet, blir overrasket.
- **Musikken har puls** og treffer de store hendelsene i bildet. Alvorlige filmer har roligere musikk.

- **Bli i verden.** Scener glir over i hverandre inne i bildet: kameraet flytter seg, noe vokser og blir til det neste, dagen blir natt. Aldri hvitt blink. Aldri fade til svart før helt til slutt.
- **Kameraet vet hvor det skal.** Enten står det helt stille, eller så er det på vei til noe seeren skal se. Aldri en liten bevegelse én vei og så en stor en annen vei: eieren kalte det «usikkert». La tingene i bildet leve mens kameraet hviler. Begynn bevegelsen når replikken nevner det nye, og bruk én bevegelse per mål. Tegnede filmer bruker `kamera()` i `motor/kamera.js`, som varsler «Kamera nøler» med tidspunkt når du rendrer. Rett alle varsler før full rendring; `rolig()` gjør nølingene om til ro.
- **Kameraet har det ikke travelt.** Første utgave av «Skipbruddet» fikk over 30 kameramål på tre og et halvt minutt, for å få nok bevegelse i målingen. Eieren kalte det «kaos», et kamera som «zoomer raskt inn og flyr rundt». Portene så det ikke. Bruk få, faste utsnitt, rundt tre flyttinger i minuttet, og flytt bare når historien skifter sted. Er en replikk for stille, gjør hendelsen i bildet større. `hast(KP)` i `motor/kamera.js` finner flyttinger som går for fort: `for (const h of hast(KP)) console.warn('Kamera haster', JSON.stringify(h));`
- **Lange innstillinger**, minst ti sekunder i snitt. Det er figurene og tingene som gir liv, ikke klippingen.
- **Én ting i fokus om gangen**, og ro nok til å se den.
- Overflater og materialer skal stå i ro. Bare det som beveger seg, skal endre seg.

Lyden lages i `lyd.py` slik STILFILM.md sier. Behold nivåene. Stemmen skal være tørr: ingen romklang eller ekko på den.

## 4. Porter

    python storfilm/motor/porter.py <film>               # manus og tidslinje
    python storfilm/motor/porter.py <film> <video.mp4>   # også bevegelse under tale, klipp, svart, hvitt og stillstand

Kravene står i `storfilm/KONTROLL.md` og er like for alle filmene i Eiriksbok. Alle portene skal være grønne før filmen kommer på nettsiden. Rendre en liten utgave av hele filmen først, kjør portene på den, og se på kontaktark tett over hver overgang. Portene ser ikke om filmen er god. Det må du.

## 5. Miniatyrbildet

**Alle filmer skal ha en miniatyr som gir lyst til å trykke, som på YouTube.** Uten den stopper `publiser.mjs`. Skriv `storfilm/filmer/<film>/miniatyr.js` og lag bildet før rendringen, så blir det med:

    node storfilm/motor/render.mjs <film> miniatyr

Det skriver `miniatyr.jpg`, og `miniatyr-prove.png` der du står. Den viser bildet i tre størrelser. Ikke commit prøvebildet. Verktøyene ligger i `motor/miniatyr.js`: `utsnitt` (nærbilde fra filmen), `skygge`, `ord`, `klistremerke` og `straaler`. Se på `klostrene`, `stillehavet`, `ar-null` og `tuva-pompeii` først.

1. **Én ting i nærbilde.** Et ansikt med en tydelig følelse, eller én merkelig ting. Fyll minst halve høyden. Et helt landskap virker ikke.
2. **Ett til tre ord, kjempestore.** De skal vekke et spørsmål, ikke gjenta tittelen: «UTEN KART», «1 BOK = 1 ÅR», «SNEGLER?!». Kan du ikke lese dem i den minste ruta, er de for små.
3. **Tydelig kontrast.** Lyst mot mørkt, og farger som skiller seg fra de siste filmene på forsiden.
4. **Aldri lureri.** Det bildet lover, må komme i filmen og stå i artikkelen.
5. **Alvorlige temaer** skal også vekke nysgjerrighet, men med ro: ingen «?!», ingen stråler, ingen ofre som blikkfang. «Bare tre dager» er løftet fra soldatene i filmen om Kambodsja.
6. **Hold nedre høyre hjørne fritt.** Der står varigheten. Ikke la ordene dekke ansiktet.

Lag to ulike forslag, se på begge i minste størrelse, og velg det du selv ville trykket på. Skal bare bildet byttes senere, holder det å pushe ny `miniatyr.jpg` til en `claude/`-gren. «Miniatyrbilde» på GitHub laster den opp uten å rendre filmen. Kjør så `publiser.mjs` igjen.

## 5b. Rendring

Se først at ingen annen film rendres. To samtidig deler på de samme maskinene, og begge blir trege:

    gh api "repos/pattidatti/eiriksbok/actions/workflows/storfilm.yml/runs?per_page=5" --jq '.workflow_runs[] | [.head_branch,.status,.conclusion] | @tsv'

Vent til den andre er ferdig. Skriv så `storfilm/filmer/<film>/rendre.json` og push:

    { "biter": 48, "n": 1, "plakat": 60 }

`plakat` er bare en reserve. Bildet på nettsiden er miniatyren, se under. GitHub rendrer, legger alt i R2-bøtta `eiriksbok-film` under `<film>/` og kjører portene til slutt. Trenger du en ny rendring uten andre endringer i fila, øker du `"utgave"`.

Følg kjøringen til den er ferdig, uten å spørre oftere enn hvert femte minutt. Er den rød, retter du og pusher på nytt. Hent den ferdige videoen, og se på hele i tette kontaktark før du går videre. Sammenlign den så med bildene slik de blir i økta di:

    UTEN_GPU=1 python storfilm/motor/sammenlign.py <film>

Nettleseren hos GitHub har mistet figurer, og latt dem henge igjen i neste scene, uten at portene alltid så det. `motor/film.html` lar derfor prosessoren tegne alle 2D-lerreter, så du trenger ikke egne omveier i filmen. Er sammenligningen likevel rød, viser `avvik.png` hvor. Skriv det i rapporten.

**Må du endre felles kode** (`motor/`, `stiler/` eller `src/`), ser du først på åpne pull requester (`gh api "repos/pattidatti/eiriksbok/pulls?state=open" -q '.[]|"\(.number) \(.title)"'`) og på `git log --oneline -10 origin/main -- storfilm src/features/film`. Holder en annen økt på med det samme, lar du være og skriver ønsket i rapporten.

## 6. Tittel og ut på nettsiden

**Tittelen** står alene på filmsiden, uten artikkelen ved siden av. En elev som aldri har hørt om emnet, skal skjønne hva filmen handler om. Skriv emnet først, så kolon og det mest spennende: «Røde Khmer: folkemordet i Kambodsja», «Stillehavets sjøfarere: veien uten kart». Ikke «År null» eller «Kartet inni hodet». Høyst rundt 50 tegn. Tittelen må ha med et ord fra emnet foran kolon i artikkeltittelen, ellers stopper `publiser.mjs`. Er de ordene bare et bilde («Den usynlige revolusjonen: rent vann og kloakk»), bruker du det egentlige emnet og skriver grunnen i `"tittelvalg"` i `manus.json`. Den kan endres til slutt uten nytt opptak.

    node storfilm/motor/publiser.mjs <film>

Skriptet sjekker at videoen kan spilles av, og skriver fila som gjør filmen synlig. **Kjør det bare når alt i `storfilm/KONTROLL.md` stemmer.** Ellers holder du filmen tilbake slik det står der.

Skriv `storfilm/filmer/<film>/RAPPORT.md`: valg av stil og hvorfor, tidsbruk, sekunder per bilde, resultatet av portene, hva du er fornøyd med, hva som ikke er bra nok, og hva du ikke fikk sjekket. Vær ærlig.

Flett inn `origin/main` i grenen, og sjekk med `git diff --stat origin/main` at du bare har endret filmens mappe under `storfilm/filmer/`, fila under `src/features/film/video/`, eventuelt stilen din under `storfilm/stiler/`, artikkelen hvis Fremmedtesten krevde det, og `storfilm/KONTROLL.md` hvis du lærte noe som gjelder alle filmene. Kom artikkelen fra eierens kø, merker du også linja i `docs/filmer/ideer.md` med `(ferdig: <dato>)`. Push, og lag en pull request:

    gh api repos/pattidatti/eiriksbok/pulls -f base=main -f head="claude/storfilm-<film>" -f title="film: <Tittel> (<fag>)" -f body="Film til <artikkelsti>. Spill av: https://xn--lrmeg-sra.no/film/<artikkelsti>

    eiriksbok-daily-film"

Ordet `eiriksbok-daily-film` gjør at den merges av seg selv når Lint er grønn. Sjekk etter et kvarter at den ble det (`gh api repos/pattidatti/eiriksbok/pulls/<nr> --jq .merged`). Aldri `push --force`, og aldri push rett til `main`.

## 7. Rapport

Kommenter på issue #12: `## Film <dato>: <Tittel>`, lenke til filmen, stil, lengde, tid brukt, sekunder per bilde hos GitHub, og det du er minst fornøyd med. Ble filmen ikke ferdig, skriver du hva som stoppet den og hva neste kjøring må gjøre.
