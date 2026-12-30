# Kjøpmannen (mappa heter nettverk)

Et rolig handelsspill i en åpen verden. Eleven begynner med én skog i Lübeck i 1340, finner byer i tåka, bygger opp
handelen og velger sine egne mål. Ingen kapitler, og ingenting kan tapes for godt. Planen videre står i
`docs/kjopmannen/PLAN.md`.

Spillet ligger på `/oving/hansaen` og er lenket fra artikkelen om hanseatene. Forsiden har én knapp som går rett inn i
verdenen eleven spilte sist, og en liste over de tre verdenene.

De første utgavene («Hansaen på tid», Svartedauden og «Reisen» med fem kapitler) er fjernet. De ligger i git fra før
29. desember 2026, blant annet krigen mot kongen med skipsverft og kogger, som kan være til nytte når kampskipene kommer.

| Skript | Når |
|---|---|
| `npx tsx scripts/nettverk-verden-sim.mts` | Etter hver endring i regler eller tall. `--lang --del=1/3` gir 160 år, delt i tre |
| `npx tsx scripts/nettverk-kart.mts` | Når det kommer nye byer eller steder |
| `npx tsx scripts/nettverk-storbyer.mts [by]` | Når oppskriften på en by er endret |
| `node scripts/nettverk-kartbilder.mjs` | Når kartet, `kartbilde.ts` eller tegningene i `hansaKart.ts` er endret |

| Fil | Hva |
|---|---|
| `NettverkSpill.tsx` | Forsiden og lista over verdenene |
| `Spillflate.tsx` | Knappene og kortene oppå kartet. `Folk.tsx`, `Reise.tsx` og `Veier.tsx` har hver sin del |
| `sild.ts` | Reglene for handelen: produksjon, veier, skip, salg, vekst og sjørøvere. Tallene står i `TALL` |
| `oppstart.ts` | De fem oppdragene i starten, og rådene til dem |
| `verden/verden.ts` | `Verden` arver `Sild`: alt som gjør verdenen til en verden |
| `felles.ts` | Kart og veier. Ingen tegning |
| `lerret.ts` | Lerret, kamera, tidssteg og pekerhendelser |
| `sildScene.ts` | Kartet på skjermen: veier, skip, byer, trykk og meldinger. Arves av `verden/storbyScene.ts` (byene), `verden/flaateScene.ts` (flåtene) og så `verden/verdenScene.ts` (tåka og resten) |
| `hansaKart.ts`, `kartbilde.ts` | Tegningen av det store kartet. Brukes av skriptet, ikke mens eleven spiller |
| `hansaTegn.ts`, `sildTegn.ts`, `byTegn.ts` | Skip, bymerker, varer, bygg, hus og vann |
| `kart/*.json` | Laget av skriptene. Ikke rediger for hånd |

## Det eieren har sagt, og som fortsatt gjelder

- Roligere, dypere og større, «nesten Paradox». Ingen kapitler. Ingen skal måtte slette ting de har bygd.
- Skjermen skal være ryddig: transport går bak byene, skip er små, og hylla med varer vises når eleven peker på byen.
- Spillet ber aldri om noe som ikke går an ennå. `kanLages(vare)` svarer på det, og robotene sjekker det.
- Ett kamera hele veien, fra Europa og ned til boden på torget.
- Funksjonene må være så lette at eleven rekker å tenke på hendelsene.

## Handelen

- **Kjeden i starten.** Skog gir ved. Ved gir salt i Lüneburg og tønner hos bøkkeren. Sild + salt + tønne gir saltsild.
  Silda kommer bare om høsten og råtner fort, så lagrene må fylles før den kommer. Det er fagregelen.
- **En by vokser** når folk har fått det de trenger *og* eleven betaler (`voks`).
- **Fremmede byer** tar halvparten i toll til eleven har kontor der. Byen må ha kjøpt 25 varer før den gir kontor, fordi
  hansaen fikk rettigheter av byer som trengte varene.
- **Sjørøverne** (`Rovere` i `sild.ts`) tar halve lasten på skip som ikke har en flåte i nærheten. Se «Kampskipene».
- **Alle veier** (`Veier.tsx`): tabell der eleven kjøper og selger og stopper varer. Spillet står stille imens.

## Folk, brev og funn

- **Personene** står i `folk.ts`: brevet, valget, takken og det sanne de lærer bort. Personene er diktet, `fakta` skal være
  sant. Ansiktene tegnes i `folkTegn.ts`.
- **Brev** kommer ett om gangen, og åpnes bare når eleven trykker på ansiktet. Et nei betyr at personen spør igjen senere.
- **Bestillinger** (høyst to) hentes fra lageret i byen og teller som vanlig salg. **Venner** betaler 10 % mer.
- **Funn** (`funn.ts`, `funnTegn.ts`) er ekte steder på kartet, med en kort og sann historie. Plassene regnes ut av
  kartskriptet, og `FLYTT` retter dem som ville ligget oppå noe. Et nytt sted trenger lengde og bredde i skriptet, tekst
  og en tegning.
- **Reiseboka** (`Reise.tsx`) samler funn og venner. **Bli med** (`bliMed`): kameraet følger et skip eller en vogn.
- **Folk i gata svarer** (`snakk.ts`, `boble.ts`). Annenhver replikk er til nytte, annenhver er småprat.
- Trykk går i denne rekkefølgen: brev, by, skip, funn, vei.

## Skjermen

- **Hånda.** Et råd kan ha med stedet det gjelder: `[tekst, by]` eller `[tekst, by, til]`. Gjør eleven ingenting i tre
  sekunder, peker en hånd på byen, tomta eller veien, eller den drar en ny vei.
- **Kort legger seg ved det de gjelder** og dekker minst mulig: `plasser()` i `Spillflate.tsx`.
- **Baseline er 1366x633**, vinduet en Chromebook har når nettleseren tar sin plass.
- **Mobil og brettbar telefon:** under 900 px bredde eller 500 px høyde (`erSmal` og `useSkjerm` i `klasser.ts`). Ett kort om
  gangen (`ark`), og små merker som åpnes med et trykk (`Merker`). Test 390x844, 844x390, 344x882, 673x841 og 841x673 med
  ekte trykk.
- **Lyset** kommer alltid fra øverst til venstre. Landskapet er blekt, så byer og veier er tydeligst.
- **Effekter** (`hansaEffekter.ts`) er bare pynt og endrer aldri reglene. Med «reduser bevegelse» blir de borte.

## Musikk og lyd

- Motoren er felles med Feltherren og ligger i `src/lib/spillyd/`. `lydbok.ts` her sier bare hvilke lyder spillet har.
- Alle stykkene er bygd rundt **ett hovedtema** (spranget d-a, så c-b-a ned igjen). Hvert er delt i biter på åtte takter,
  og hver bit i fire lag: `bunn`, `tema`, `svar` og `fyll`. Lagene skrus opp og ned mens biten spiller.
- `stemning()` i scenene velger stykke og styrke ut fra sted, størrelsen på byen, årstid, storm og sjørøvere.
- Lydene lages av `scripts/spill-lyd/kjopmannen_musikk.py` og `lag.py`, som skriver `public/audio/kjopmannen/`,
  `musikkplan.json` og `lydplan.json`. Et nytt stykke legges inn i `SUITER` og i `stemning()`.

## Verdenen (etappe 1)

Eleven får fem oppdrag som viser hvordan alt henger sammen, og velger så sine egne mål.
36 byer ligger i tåka, fra Trondheim til Aleksandria. Frøet bestemmer hva byene kan lage, hvilke ambisjoner som tilbys, og hva som hender, så to verdener blir ulike.

| Fil i `verden/` | Hva |
|---|---|
| `verden.ts` | Reglene: priser, speidere, omdømme, ambisjoner og hendelser. `VTALL` har tallene |
| `tilstand.ts` | Det som lagres i tillegg til tilstanden i `sild.ts` |
| `data.ts`, `byPlaner.ts` | Byene, hva de kan lage, og hvordan de ser ut inni |
| `ambisjoner.ts`, `regi.ts` | Innholdet: 22 ambisjoner med tre trinn, og hendelsene. Nytt innhold trenger bare en ny post her |
| `raad.ts` | Regner ut hva som lønner seg mest nå. Brukes av teksten nederst, hånda og robotene |
| `robot.ts` | Fem lynner som spiller i testen. `umulig()` sjekker at spillet aldri ber om noe som ikke går |
| `verdenScene.ts` | Tåka, ryktene, speiderne, handelsårene og alt som sendes til skjermen (`hud.ts`) |
| `VerdenUi.tsx` | Kortene: ambisjoner, hendelser, rykter, priser og handelshuset |
| `lagring.ts` | Tre plasser i nettleseren (`nettverk-verden-1` til `3`). |

- **Tida står stille** mens et kort er oppe. Kortene dekker hele kartet, så ingenting kan bygges bak dem.
- **Omdømme:** et holdt løfte gir alltid litt, et brutt løfte tar litt. En grad eleven har fått, kan ikke mistes.
- **Pris:** får folk mye av en vare, synker prisen. Trykk på en vare i lista for å se hvem som kjøper, og for å si «ikke selg her».
- **Kameraet er elevens** etter starten. Rådene peker, men flytter aldri kartet. Bare en ny by henter kameraet.
- **Langt ute** blir veiene til handelsårer, tykkere jo mer som går der, og farkostene skjules.

### Storbyene (etappe 2a)

Alle 36 byene er hele byer i liten skala: opptil 18 tomter i fem bydeler, 150 til 280 hus som kommer ett for ett, og store
byggverk. Lübeck er tegnet for hånd. De andre 35 lages av oppskrifter i `storbyer.ts` og `sorbyer.ts`. Vannet og hovedgatene
deres kommer fra `byPlan.ts` og `byPlaner.ts`.

| Fil i `verden/` | Hva |
|---|---|
| `storby.ts` | Reglene: bydeler, hvilke tomter som åpner når, hva som passer hvor, og byggverkene (`VERK`) |
| `storbyer.ts` | Oppskriftene for de 18 byene i nord: form, bydeler, byggverk med navn og tekst, farger og hustyper |
| `kart/storbyer.json` | Tomtene og plassene til byggverkene. Laget av `npx tsx scripts/nettverk-storbyer.mts [by]`, ikke rediger |
| `storbyPlan.ts` | Kartet: elver, gater, bru, kai, mur og port |
| `storbyTegn.ts` | `Bybilde` maler byen, og husene, byggverkene, folkene og dyrene tegnes her |
| `storbyScene.ts` | Kameraet i byen, trykk på tomter og byggverk, og alt som rører seg |

- **Stedet betyr noe.** Skog og åker ligger utenfor muren, bryggeri og salteri gir mer ved vannet, og naboer som lager
  noe for hverandre gir mer. En smie tett på andre bygg kan ta fyr. `grunner()` gir teksten eleven ser.
- **Byggverk** tar flere år og går dobbelt så fort når det er ved på lageret.
- **Byene i sør** (innlandet, Atlanterhavet og Middelhavet) ligger i egne filer: `sordata.ts` (hva de lager og kjøper, og `etter`:
  hvor mange byer eleven må kjenne før noen forteller om dem), `sorPlaner.ts` (vann og hovedgater), `sorbyer.ts` (oppskriftene),
  `sorIkoner.ts` (bymerkene) og `sorTegn.ts` (varer og bygg). Der blir det aldri snø (`mildt` i `byPlan.ts`).
- **Det store kartet** er ferdige bildefliser (se «Fart»). Først kan eleven bare flytte seg i nord, og feltet blir større når
  noen forteller om en by i sør (`storreKart` i `verdenScene.ts`, `settFelt` i `lerret.ts`). Kartet regnes ut av `npx tsx scripts/nettverk-kart.mts`. De gamle byene må
  aldri flytte på seg, og de gamle rutene må ha samme lengde, ellers havner skip i lagrede spill feil.
- **Lange sjøveier finnes ikke:** `Sjokart.har(a, b)` sier om et skip går rett mellom to byer. `vei()` kaster en feil ellers.
- **En ny vare som mange kjøper i nord,** legges i `sor` på byen i `data.ts`. Da endres ikke eldre verdener, for den trekkes ikke.
- **Ny storby eller endret oppskrift:** rediger `storbyer.ts`, kjør `scripts/nettverk-storbyer.mts` (omtrent 10 sekunder), og så
  `npx vitest run src/games/nettverk/verden/storbyer.test.ts`. Gamle lagrede verdener flyttes over av `tilStorby`.
- **Fart:** bakken er det dyre. `Bybilde` har byen ferdig om sommeren og om vinteren, `bredBakke` har den i skjermstørrelse
  med kant rundt, og `bakkeISkjermen` har den helt ferdig når kameraet står stille. Ett nytt hus maler bare sin egen bit.
  Tegn aldri noe over hele skjermen i `tegnBykart` uten å måle. Målt med fire ganger tregere maskin: rundt 50
  bilder i sekundet inne i byen, 23 til 28 mens den dras, og rundt 23 mens kameraet flyr inn.

### De andre handelshusene og hjelperne (etappe 2b)

| Fil i `verden/` | Hva |
|---|---|
| `rival.ts` | Fem handelshus med hvert sitt lynne: når de kommer, hva de kjøper, og det eleven kan gjøre med dem |
| `rivalregi.ts` | Hendelsene med dem: ankomst, veddemål, rykter, lån. De ligger i den samme lista som resten (`HENDELSER`) |
| `faktor.ts` | Hjelperne: fire regioner, og hva de har lov til å gjøre |

- **Et hus er en tomt** med bygget `rivalhus`. `rivalfeil()` sjekker at tomtene og lista over hus stemmer, og robotene kjører den.
- **Skipene deres** er bare en plass på en vei (`skip.d`). Når de er framme, faller prisen på varen de selger. De tar aldri den
  siste ledige tomta i en by.
- **Eleven kan** kjøpe huset, lage en avtale på tre år eller starte en krig om prisene. Et hus som gir opp, kan komme igjen senere.
- **Hjelperne** bruker rådgiveren (`tiltak()` i `raad.ts`) for sin region, og høyst en femdel av pengene på én ting.
- **Nytt handelshus:** ett innslag i `HUSENE` og ett ansikt `r-<id>` i `folkTegn.ts`. Alle hendelsene virker da med en gang.

### Slekta og pesten (etappe 4)

| Fil i `verden/` | Hva |
|---|---|
| `slekt.ts` | Lederen, ektefellen, barna og arven. `TREKK` er det hver av dem kan være god til |
| `slektregi.ts` | Kortene for bryllup, læretid og arv |
| `pest.ts` | Pesten: når den kommer, hvordan den går fra by til by, og kortet |

- **Tida:** lederen er 28 år når spillet begynner. Etter 45 kan eleven gi nøklene videre selv. Etter 54 kan lederen dø ved nyttår.
- **Arven** gir alltid tre å velge mellom: voksne barn, så ektefellen, så en niese eller nevø. Ingen kan stå uten arving.
- **Pesten** kommer første gang i 1349 og følger veiene eleven har laget. Holdes skipene igjen, når den færre byer. En syk by
  arbeider sakte. Etterpå mangler den folk i noen år, så arbeidet går litt saktere, men folk betaler mer.
- **Kort som må komme** (arv, pest, nytt handelshus, læretid, bryllup) står i rekkefølge øverst i `nesteHendelse`. Alt annet er
  tilfeldig. Det er alltid minst et år mellom to kort, bortsett fra når eleven selv ber om en ny leder.
- **Jubileet** kommer etter 50, 100 og 150 år, og i år 1500. Spillet stopper ikke der. Krøniken (`Kronike` i `VerdenUi.tsx`) har
  ett kapittel for hver leder.
- **Portrettene** i slekta lages av et tall: `s-<tall>-<k|m>-<b|v|g>` i `folkTegn.ts`.

### Kampskipene (etappe 5)

| Fil i `verden/` | Hva |
|---|---|
| `sjokrig.ts` | Reglene: flåter, ordrer, lønn, verft, krigen om Øresund, kaperbrev og toll. Tallene står i `STAL` |
| `sjoslag.ts` | Ett sjøslag, uten tegning. Tallene står i `STALL` |
| `sjoregi.ts` | Kortene: sundtollen, krigen, freden og vitaliebrødrene |
| `hav.ts` | Hva som er sjø, og den korteste veien mellom to steder. Bruker `kart/hav.json`, som `nettverk-kart.mts` lager |
| `flaateScene.ts`, `slagbilde.ts` | Flåtene på kartet, og slaget som fyller skjermen |
| `kampTegn.ts`, `SjoUi.tsx` | Tegningene av skip og folk, og knappene og kortene |

- **Stedet er ordren.** Eleven drar flåten til et sted, og `maalVed` finner ut hva det betyr. Det finnes ingen egen meny for ordrer.
- **Tre ordrer slår hverandre i ring** (`SVAR`): gå om bord slår skyt, lenk slår gå om bord, og skyt slår lenk. Knappene sier
  dette til eleven, så det må stemme for alle flåter. Testen i `sjokrig.test.ts` passer på.
- **Tida står** når to flåter møtes, og mens slaget varer. Slaget lagres, så eleven kan lukke spillet midt i det.
- **Krigen** er én strek fra -100 til 100. Slag, vakt i sundet og stengte havner flytter den. Begge utfall gir et valg, og ingen
  av dem er slutten. Robotene vinner omtrent halvparten.
- **Eldre lagringer** hadde vaktskip på veiene. De blir til snekker i en flåte.

## Fart

Alt dette er gjort for at spillet skal gå jevnt på en Chromebook. Ta vare på det:

- **Kartet over verdenen er ferdige bilder.** `ferdigkart.ts` henter en liten oversikt først, og så flisene rundt det
  eleven ser. Endrer du `hansaKart.ts`, `kartbilde.ts` eller kartet, må `node scripts/nettverk-kartbilder.mjs` kjøres.
- **Storbyene males i en egen tråd** (`verden/bymaler.worker.ts`). `verden/bymaler.ts` bestiller, og får bilder tilbake.
  Når et hus kommer, sendes bare flekken der det står, og den tegnes oppå bildet av byen. Etter mange flekker
  kommer hele byen på nytt. Finnes ikke tråden, males byen litt i hvert bilde.
  Koden som maler, kan ikke bruke `document`. Nye lerreter lages med `nyttLerret` i `flate.ts`.
- **Kartet skaleres i en egen tråd** (`kartmaler.worker.ts`), sammen med snøen og tåka. `bestillKart` i `lerret.ts` ber om
  kartet dit kameraet er på vei, så det er klart når det kommer fram. Uten tråden tegner spillet kartet selv.
- **Det som ligger stille, tegnes én gang** (`visLag` i `lerret.ts`), med god kant rundt skjermen. Når eleven drar eller
  zoomer, flyttes og strekkes det samme bildet. Er det en kant som mangler, tegnes bare den, litt grovere. Legg derfor
  ikke noe som rører seg i `tegnLag`, og ikke noe som endrer seg ofte i `lagNokkel`. Snø og tåke hører til i `tegnBunn`.
- **I starten ligger det pergament over skjermen** til kartet er klart. Lyden og det første rådet venter litt.
- **Tunge utregninger deles opp.** Rådet nederst regnes ut litt i hvert bilde (`tiltakIBiter` i `verden/raad.ts`).
- **Tegninger og tekst er ferdige bilder** (`bilde` i `hansaTegn.ts`, `tekstbilde` i `lerret.ts`). Hvert skjermbilde har
  bare noen få millisekunder til å lage nye.
- **Spør aldri nettleseren om størrelsen på skjermen** mens det tegnes. Bruk `this.skjerm`.
