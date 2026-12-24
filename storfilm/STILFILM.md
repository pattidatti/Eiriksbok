# Oppdrag: ekte prøvefilm i egen stil, laget helt i skyen

Du kjører i en skyøkt uten skjermkort og uten hjelp fra noen. Startmeldingen sier hvilken stil, artikkel og replikker du har fått. Lag utdraget som en ferdig film med stemme, musikk, lydeffekter og teksting. Fem økter lager hver sin film samtidig, og eieren skal sammenligne dem. Målet er at en 14-åring vil se resten.

Les `storfilm/LESMEG.md` først (motoren, hva eieren liker, lydnivåer, feil vi har gjort). Se så på alt i `storfilm/stiler/`.

## Utgangspunktet

- `stiler/kunst.js` er et felles motiv (vikingskip, folk, fjell, bølger) der hver del har en rolle. `stiler/<stil>.js` viser hvordan stilen din tegner det. Eieren har sett prøvene og liker dem. **Behold uttrykket, og gjør det bedre.** Skipet er bare en prøve: tegn det filmen din trenger.
- `film.js` eksporterer `tegn(t)` som gir et lerret på 1920 x 1080 for tida `t`, og kan eksportere `start()` for forberedelser. `film.html` kobler det til `motor/render.mjs`, delinga i biter og monteringen. Samme `t` må alltid gi samme bilde, fordi filmen rendres i biter på mange maskiner.

## Slik blir den god

- **Fortell, ikke pynt.** Bildet viser det stemmen sier, akkurat når den sier det. Skriv først en liste med ett bilde per tanke, og gjerne to eller tre per replikk når den er lang.
- **Filmspråk.** Få, lange innstillinger der noe skjer i bildet. Ikke nytt klipp per replikk. La bildet stå noen sekunder uten tale når noe er vakkert eller viktig (`motor/pust.py` legger inn pausen). Aldri hvitt blink eller fade til svart mellom scener. Bli helst i én verden hele filmen, og la kameraet flytte seg eller la noe i bildet bli til det neste.
- **Overganger som hører til stilen.** Broderiet sys og rulles videre. Skyggeteateret bytter lys og klipp. Akvarellen flyter utover. Plakaten bygges lag for lag. Trelekene snurres inn på scenen.
- **Folk skal være noen.** Ansikt, holdning og drakt som passer tid og sted. De gjør noe, og de viser hva de føler. Tegn dem i stor nok størrelse til nærbilder.
- **Én ting i fokus om gangen.** Mye som rører seg samtidig, blir kaos.
- **Lite tekst i bildet.** Tekstingen ligger i eget felt under. Årstall, stedsnavn og ett nøkkelord er nok. Bruk æ, ø og å riktig, og aldri tankestrek.
- **Riktig.** Bare det artikkelen og manuset sier. Sjekk drakter, bygninger og gjenstander mot tid og sted. Er noe usikkert i manuset, skal bildet også vise at det er usikkert.
- **Tone.** Alvorlige tema får ro og respekt: ingen vitser, ingen skrekk.

## Lyd

Egen, nyskrevet musikk som passer tid, sted og stemning, og som følger filmen: tema, utvikling, pauser. Aldri noe som ligner en kjent låt. `motor/lyd.py` har orkesteret og effektene; lydfonten har alle vanlige instrumenter, og du kan legge til flere (også trommer) i din egen `lyd.py`. Lag effekter til det som skjer i bildet. **Behold nivåene i `NIVÅ`:** eieren har to ganger syntes at musikk og effekter var for høye. Du kan ikke høre lyden, så mål den, og kjør talegjenkjenning på miksen.

## Det du lager

1. `python storfilm/motor/tidslinje.py <artikkel> <film> <replikker>` lager `data/tidslinje.json` med den innspilte stemmen. Replikkene er ordrette og skal ikke endres.
2. `storfilm/filmer/<film>/film.js` og `lyd.py`, og flere filer der hvis det gir orden.
3. `storfilm/rendre.json`: `{ "film": "<film>", "stemme": "<mappa til artikkelen, f.eks. historie/vikingtiden>", "biter": 16, "n": 1 }`

Verktøy for stilen som andre filmer kan bruke, legger du i `storfilm/stiler/<stil>.js`. **Ikke endre andre filer utenfor filmens egen mappe,** for de andre øktene bruker dem også. Må noe i `motor/` rettes, så skriv det i rapporten og gjør den minste endringen som virker.

## Sjekk

`UTEN_GPU=1 node storfilm/motor/render.mjs <film> bilder 3,8,12 --ut ark.png` gir prøvebilder.

- Se på hvert klipp i full størrelse, og på bilder tett etter hverandre der noe beveger seg.
- Gå minst fire runder: tegningene, fortellingen, bevegelsen, helheten. Rett det du ser. Ville du hengt bildet på veggen? Skjønner du historien uten lyd?
- Rendre hele filmen i liten størrelse og let etter hopp med `motor/kontroll.py`.
- Under 6 sekunder per bilde i 1080p uten skjermkort (trefigurer: under 9).
- Store baner med skygge på et lerret (`shadowBlur`) kan forsvinne uten feilmelding. Tegn uten skygge først, og legg skyggen på når lerretet tegnes videre.

## Levering

Push til grenen din. Når `rendre.json` endres, rendrer GitHub filmen og legger den i R2 under `video/<film>/`. Følg kjøringen til den er ferdig, og rett og push igjen hvis den feiler. Ikke lag pull request, og ikke rør `main`.

Skriv til slutt `storfilm/filmer/<film>/RAPPORT.md` og push den: tidsbruk, sekunder per bilde, hvor lenge GitHub rendret, hva du er fornøyd med, hva som ikke er bra nok, og hva du ikke fikk sjekket. Vær ærlig. Bokmål, uten tankestrek.
