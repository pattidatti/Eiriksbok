# Tjeneren til Tåkelandet

Spillet ligger på `/oving/taakelandet`. Uten tjener spiller hver elev alene på sin egen maskin. Med tjener er alle i den samme verdenen.

## Slik er det satt sammen

| Fil | Hva den gjør |
|---|---|
| `worker.ts` | Skallet: tar imot elever, lagrer, og passer på at vi holder oss på gratisnivået |
| `src/features/taakelandet/nett/tjener.ts` | Selve tjeneren. Ren kode uten Cloudflare, så den kan prøves med `npx vitest run src/features/taakelandet` |
| `src/features/taakelandet/nett/pakker.ts` | Beskjedene mellom elev og tjener |
| `src/features/taakelandet/regler/` | Reglene. De samme brukes av spillet, prøvene og tjeneren |

Hele verden er ett «Durable Object»: et lite program hos Cloudflare som husker ting mellom besøk.

- **Er du alene, styrer maskinen din monstrene.** Da sender den nesten ingenting.
- **Er en annen elev nærmere enn 75 meter, tar tjeneren over** de samme monstrene. Den gir dem tilbake når dere går fra hverandre.
- **Det som skjer på veien, skjer for alle som går sammen.** Den med lavest nummer er vert, og maskinen hans velger. Den sender én beskjed (`scene`) med plassen og et frø, og alle bygger det samme av frøet. Hva monstrene gjør, står i `regler/manus.ts`, og det kjører tjeneren. Møtes dere eller skiller lag midt i noe, følger det med over. Tjeneren sier nei til hendelser den ikke kjenner, som er for langt unna, som kommer for tett, eller når det alt er mange monstre der.
- **Gårdene er ulike fra elev til elev, men monstrene er felles.** Tjeneren setter tussene ut når minst én av dem som er der, ikke er ferdig med gården. Når den siste er jaget, sier den `sammen` til alle som var med, også den som falt på veien.
- **I hulene husker tjeneren hvem som er slått og såret** så lenge noen av dere er der. Faller én, våkner hen ved bålet og kommer tilbake til den samme hula. Alle som er i rommet når kjempa faller, får sin egen belønning.
- **Du kan reise opp en venn som ligger nede** (`opp`), og et tre du feller, faller hos dem som er nær (`tre`).
- **Klokka på himmelen er lik når dere går sammen.** Den ene stiller seg etter den andre på noen sekunder. En fremmed kan ikke spole den første dagen din. De store dyra går etter klokka til tjeneren.
- **Et døgn i verden er et døgn på ordentlig**, men verden går aldri mer enn ett døgn framover om gangen når ingen har vært der. Derfor står den stille i feriene.

## Prøv den på din egen maskin

```bash
npx wrangler@4 dev --config cloudflare/taakelandet/wrangler.toml --port 8790 --var PROVE:1
```

```bash
npm run dev
```

Åpne `http://localhost:5173/oving/taakelandet?tjener=ws://localhost:8790/`. Bruk et privat vindu for elev nummer to, for hver nettleser er én elev.
`PROVE` slår av sjekken av hvilken side du kommer fra, og åpner `http://localhost:8790/tall`, som viser hva som er brukt i dag. Den skal aldri være på når tjeneren er lagt ut.

## Slik legges den ut

GitHub gjør det selv når tjeneren eller reglene endres på `main` (`.github/workflows/taakelandet-tjener.yml`). Etterpå går to prøveelever inn i byen og sjekker at de ser hverandre (`sjekk.mjs`). Blir den røde, virker ikke tjeneren, men elevene kan fortsatt spille alene.

Nettsiden får adressen fra `VITE_TAAKELANDET` i `.github/workflows/deploy.yml`.

- **Slå av flerspiller:** Ta bort linja med `VITE_TAAKELANDET`. Da spiller alle alene, på kopien de har på maskinen.
- **Når tjeneren legges ut på nytt,** mister elevene de andre i noen sekunder og kobler seg på igjen selv.
- **Endrer du beskjedene i `pakker.ts`,** må gamle og nye nettlesere forstå hverandre en stund. Noen har siden åpen fra før. En eldre nettleser går fint med en nyere tjener. Motsatt vei sier den eldre tjeneren nei til å lagre sekker som er større enn den kjenner, uten at eleven får vite det. Da ligger det nye bare i nettleseren til eleven, og kommer til tjeneren først når den også er ny. Legg derfor ut tjeneren før siden, og gå aldri tilbake til en eldre tjener.

## Hva det koster

Gratisnivået er 100 000 forespørsler i døgnet, der 20 beskjeder inn teller som én. Målt mot den lokale tjeneren:

| | Forespørsler per elev i timen |
|---|---|
| Alene | 41 |
| Sammen, går og hogger | 230 |
| Sammen, slåss | 248 |
| I byen med 24 andre, går og slår hele tida | 270 |

Det gir rundt 400 spilletimer i døgnet hvis alle er sammen hele tida, og rundt 800 når halvparten av tida er alene.

Blir det travelt, bremser tjeneren selv, før Cloudflare gjør det:

| Brukt av dagen | Hva som skjer |
|---|---|
| Over 60 % | Litt lenger mellom beskjedene |
| Over 80 % | Enda lenger |
| Over 90 % | Ingen nye slipper inn |
| Over 97 % | Alle lagres, og spillet går videre alene |

25 elever på en gang bruker rundt et halvt millisekund på hvert steg, og hver av dem får 2 til 4 kB i sekundet. 150 elever på en gang brukte i snitt 3,5 av de 125 millisekundene tjeneren har på hvert steg. Det er målt på utviklingsmaskinen, ikke hos Cloudflare.

## Personvern

Alt lagres i EU, og det er låst i `worker.ts`. Eleven logger ikke inn. Spillet lager en hemmelig nøkkel i nettleseren, og tjeneren lagrer bare et tall regnet ut av den. Sletter eleven nettleserdataene, er figuren borte.

Navnet skriver eleven selv, og det lagres sammen med figuren. Spillet foreslår et navn («Glad Tiur») og ber eleven la være å bruke etternavnet sitt, men ingen kan hindre at noen skriver sitt eget fornavn.

Vil eleven bruke figuren på to maskiner, lager den ene en kode på seks tegn. Da ligger nøkkelen i minnet hos tjeneren i opptil ti minutter, og den blir aldri skrevet ned. Koden virker én gang, og ingen får prøve mer enn åtte koder på rad.

## Handel mellom elevene

To måter: bytte direkte med en som står ved siden av (`nett/handel.ts`), og Handelshallen i markedshuset i Byen (`nett/hallvakt.ts`, regler i `regler/hallen.ts`). Regelen som gjør at ingen mister eller dobler noe når nettet faller ut, står øverst i `regler/bytte.ts`:

1. Når eleven sier ja, går varene ut av sekken og inn i en lås (`sp.bytte`), og figuren lagres med det samme.
2. Tjeneren gjør begge sidene ferdig i én lagring, og husker hva som skjedde.
3. Bare et svar fra tjeneren åpner låsen. Uten svar spør nettleseren igjen når den er tilbake, også etter at siden er lastet på nytt.
4. En gammel kopi av figuren, fra før byttet, blir avvist både i nettleseren og på tjeneren (`byttenr`).

Alt i hallen ligger i én rad i tabellen `hall`. Varer og penger betales inn når budet legges ut, og ligger der til eieren henter dem i hallen eller i en bank. Et bud ligger i 14 dager, og så går det tilbake til eieren.

Et bytte er rundt 20 beskjeder inn, altså én av de 100 000 forespørslene i døgnet. 500 bytter om dagen er under 1 % av kvoten.

## Chatten

- **Bare de som er nær, ser det.** 40 meter ute, og bare de i samme hule. Det står over hodet og i chatboksen.
- **Ingenting lagres.** Det som blir skrevet, er borte når siden lukkes. Da kan heller ingen lese det etterpå.
- **Tjeneren sjekker alt** med `regler/ordvakt.ts`, både chat og navn. Stygge ord, lenker og telefonnumre blir ikke sendt. Nye ord legges til i lista der. Heter noen et ord som siden kommer på lista, får eleven et nytt navn neste gang.
- **Grenser:** fem beskjeder på rad, så én annethvert sekund. Tre stygge på rad gir to minutters pause, også om siden lastes på nytt.
- **Slå den av for alle:** sett `CHAT = "av"` i `wrangler.toml` og legg ut. Det virker etter et par minutter.
- **Eleven kan selv** skjule en annen (trykk på navnet i chatboksen) eller slå av hele chatten i innstillingene.

En beskjed teller som høyst én pakke inn. Skriver 25 elever tre ganger i minuttet hver, blir det 225 forespørsler i timen, altså 0,2 % av dagen. Skriver alle så fort de får lov, er det rundt 2 %. Det som sendes ut, koster ingenting.

## Dette stoler tjeneren på

Tjeneren setter tak på hvor fort penger og erfaring kan vokse, men sjekker ikke hver ting i sekken. En elev som kan programmere, kan derfor lage seg gjenstander, og bytte dem bort til andre. Ingen kan ødelegge for andres teiger.

## Tomter som er flyttet

Står et hus i veien for noe, flytter tjeneren det når den starter (`flyttBort`). Tomta slik den sto før, legges i tabellen `teigfor`, med samme id som i `teig`, og ingen leser den. Gikk en flytting galt, legges raden tilbake med en endring i tjeneren som kopierer `teigfor` over `teig` (og først retter det som fikk huset til å flytte, ellers flyttes det igjen).
