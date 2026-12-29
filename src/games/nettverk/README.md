# Kjøpmannen (mappa heter nettverk)

Et kjernespill som vokser med kapitler. Hvert kapittel har samme kart-, rute- og skipssystem, men
eget kart og **én ny regel som er fagstoffet**. Status: ute
siden 28.12.2026, og lenket fra artikkelen om hanseatene.

**Eierens spilltest 27.12.2026:** Hansaen «har virkelig nok for seg», men det var frustrerende å ikke
kunne få flere ruter og skip. Derfor penger og butikk i stedet for ett tilfeldig valg i året.
Svartedauden var kjedelig og er parkert: ute av menyen, men kan åpnes med `?kapittel=pest`.

- Spill: `/oving/hansaen`. Forsiden har to spill: **Åpen verden** (`?kapittel=verden`, se «Den åpne verdenen» nederst) og
  **Reisen** med fem kapitler (runde 15). `?kapittel=oster`, `nord` eller `konge`
  åpner den på et senere kapittel, `hansa` er den raske utgaven, og `pest` er parkert
- Startpunkter: `npx tsx scripts/nettverk-start.mts` (når regler eller oppdrag i reisen endres)
- Roboter: `npx tsx scripts/nettverk-sim.mts` (kjør etter hver endring i regler eller tall)
- Roboter i den åpne verdenen: `npx tsx scripts/nettverk-verden-sim.mts` (`--lang --del=1/3` for 160 år, delt i tre)
- Kart: `npx tsx scripts/nettverk-kart.mts` (når et kapittel får nye byer)

| Fil | Hva |
|---|---|
| `felles.ts` | Kart, veier, ruter, skip, fast tilfeldighet. Ingen tegning |
| `hansa.ts`, `pest.ts` | Reglene og tallene til hvert kapittel (`TALL`, `PEST`) |
| `bots.ts` | Robotene |
| `lerret.ts` | Lerret, kamera, tidssteg og pekerhendelser som scenene arver |
| `hansaScene.ts`, `pestScene.ts` | Tegning, lyd, drag og meldinger |
| `NettverkSpill.tsx` | Meny, knapper og sluttkort |
| `kart/*.json` | Ferdige kart, laget av skriptet. Ikke rediger for hånd |

## Kapitlene

| | Hansaen | Svartedauden |
|---|---|---|
| Eleven | bygger nettet | bryter nettet |
| Grep | dra mellom byer | klikk for å stenge en havn |
| Regel | varen er mest verdt der den mangler: koble den som mangler noe, til den som har det | smitten følger rutene, men det gjør maten også |
| Slutt | ti år, eller en by gir opp | våren 1351, stjerner etter hvor mange som lever |

## Nytt kapittel

1. Legg byene i `scripts/nettverk-kart.mts` og kjør det.
2. Skriv reglene i en egen fil uten tegning, og roboter i `bots.ts`. Simuleringen skal være grønn først.
3. Lag scenen. Høyst én ny regel. Kapittelet skal kunne spilles rett fra en artikkel på rundt ti minutter.

**Andre spilltest (Hansaen med butikk):** gøy, men ruter var flaskehalsen, Novgorod kom som et sjokk, og det var
fysisk vanskelig å koble. Derfor: hver ny by gir en rute med skip, ny rute kjøpes rett i draget, neste by vises
et år på forhånd, og naboene ber ikke om varen dens før noen seiler dit (eller etter 40 s). Koble ved å dra
eller med knappen «Ny rute» i byens panel (to trykk holder når byen ikke har ruter). Byen vinner alltid over håndtakene, og treffområdene måles i piksler på skjermen.

**Tredje spilltest:** «Veldig gøy, greide 10 år», men det var vanskelig å se hvilken rute som er hvilken når skipene
skulle settes inn. Derfor: trykk på en rute i kartet, så kommer pluss og minus der. Ligger flere ruter oppå
hverandre, vises alle. Resten av rutene dempes, og ruter med for få skip får et rødt tall.

**Fjerde runde (gjøre det lett å legge om nettet før hendelsene kommer):** musa over en by løfter fram rutene dit,
trykk på en by viser rutene med pluss og minus, ett stopp kan tas ut av en rute, alt kan bygges på pause, og
panelet legger seg der det dekker færrest byer. Ti år «går fint nå», så motstanden skal komme fra hendelsene.

## Hendelse 1: Stengt Øresund

Kongen varsler, og så er sundet stengt en stund: først i 1363 (kort), så 1368 (lang). Alle sjøveier mellom
Østersjøen og Nordsjøen går gjennom sundet, så nettet deles i to. Valget er toll (20 mark per skip, enkelt, men dyrt)
eller omvei: Hamburg åpner med varselet, og kjerrer tar varene over land til Lübeck. Porten i simuleringen: både toll
og omvei skal holde, å ignorere det skal som oftest gå galt.

**Fakta:** Valdemar Atterdag krevde avgift og plaget hansaskip i Øresund. Köln-forbundet kom i 1367, freden i Stralsund
i 1370. Landveien Lübeck-Hamburg var i bruk. At sundet stenges helt på et bestemt klokkeslett, er en forenkling.
Hamburg er tegnet litt for langt vest, ellers ligger byen oppå Lübeck.

## Hendelse 2: Sjørøvere

Mellom de to stengingene (1364-66), og igjen i «hold ut lenger». Røverne legger seg der eleven har mest trafikk og tar
lasten fra skip som seiler forbi. Et vaktskip (90 mark, én gang) jager dem og tar tilbake byttet pluss 30. Etterpå er det
gratis å sende det: trykk på røverne. De legger seg aldri der vaktskipet ligger. Aldri samtidig med stengt Øresund.
Porten: å jage dem skal holde (`omvei`), å la dem være skal ofte gå galt (`ranet`).

**Fakta:** Vitaliebrødrene er med vilje ikke nevnt. De herjet på 1390-tallet (Bergen 1393), lenge etter at spillet slutter,
og passer bedre i et eget kapittel. At skip seilte i følge mot sjørøvere, er belagt. Vaktskipet er en forenkling.

## Hendelse 3: Uår

Regnet ødelegger kornet i Danzig. I varseltida kan eleven kjøpe korn på lager i Lübeck (10 om gangen, høyst tre ganger,
dyrere for hver gang). Under uåret er det bare lagrene som har korn (Reval har 3), folk ber mest om korn, og byene
betaler 2,5 ganger så mye. Det som er igjen når uåret er over, selges billig. Fagpoenget: mangel gjør en vare dyr, og
den som har den, får makt. Porten: `uforberedt` skal klare seg merkbart dårligere enn `omvei`.

**Fakta:** Norge var avhengig av korn fra østersjøområdet, og kornet ble stoppet i 1284 (SNL, Hansaforbundet). Akkurat
dette uåret i Danzig er diktet.

## Rekkefølgen veksler

Øresund stenger alltid først (1363). Så kommer to hendelser til etter `PLANER` i `hansa.ts`. Planen bytter når eleven har
nådd år fem (localStorage `nettverk-plan-hansa`). Simuleringen spiller alle etter tur, eller én med `--plan 0..3`.

## Ro på skjermen (runde 6)

Eleven sa: «Veldig kaos etter hvert» og «ikke lyst til å slette ruter». Årsaken var at skipene var bundet til ruta si.
- Skipene velger rute selv: et tomt skip uten noe å hente seiler dit det er mest å gjøre (`byttRute` i `hansa.ts`).
  Plussknappene og raden med ruter nederst er borte.
- En stille rute blekner og koster ingenting. Den våkner når det kommer varer, for eksempel neste gang sundet stenger.
- Er butikken tom for ruter, overtar en ny rute plassen til den som har vært stille lengst.
- Like varer over en by er én boble med et tall. Færre ruter å kjøpe, dyrere skip og litt roligere etterspørsel.

## Utseendet: gammelt sjøkart (runde 7)

Eleven valgte sjøkartet blant fire stilprøver, men ville ha mer dybde og flere detaljer.
- `hansaKart.ts` maler bunnen: relieff, gravyrlinjer langs kysten, elver, fjell, skog, landsbyer, navn og slitasje.
  Den males én gang per vindusstørrelse, så detaljene koster ingenting mens spillet går.
- `hansaTegn.ts` tegner skip, byer, vareskilt og lapper. Hver tegning lagres som et lite bilde og gjenbrukes.
- `kart/hansa-natur.json` har elver, innsjøer og fjellkjeder, laget av `scripts/nettverk-kart.mts`.
- `kart.css` gir knapper og kort pergament og messing. Svartedauden bruker fortsatt det enkle utseendet.
- Lyset kommer alltid fra øverst til venstre. Landskapet ligger under et tynt slør, så rutene er tydeligst.

## Effekter (runde 8)

`hansaEffekter.ts` tegner mynter ved levering, streken som løper fram på en ny rute, regn og skyer i uåret,
kongens skip på tvers i Øresund, piler når sjørøverne raner, og jakta der røverskipet går ned.
Effektene er bare pynt: de lytter på hendelsene fra `hansa.ts` og endrer aldri reglene. Høyst 220 småbiter
om gangen. Med «reduser bevegelse» på maskinen blir de borte, men all informasjon er der fortsatt.

## Kontrast, skala og zoom (runde 9)

- Landskapet er blekt, og blekest rundt byene. Byene har lys kant og mørk strek, varen byen lager ligger i et
  rundt gullskilt, og det byen mangler ligger i hvite snakkebobler. Skipene er mindre enn byene.
- Zoom ligger i `lerret.ts`: musehjul, to fingre, knappene nede til venstre og tastene +, - og 0. Dra i tomt kart
  for å flytte deg. Dras en rute mot kanten, følger kartet med. Byer i krise utenfor bildet får et rødt merke.
- Kartet males i høy oppløsning én gang, så det er skarpt også når det er zoomet. Pestkapittelet har ikke zoom.

## Lager og overskudd (runde 10)

- Hver by legger det den lager på lager. Er det ledig plass om bord etter at bestillingene er lastet, tar skipet
  med overskudd til en by på ruta som bruker varen, eller til et knutepunkt der en annen rute kan hente den.
- Byen bruker eget lager først, og resten kan sendes videre. Eleven får betalt når varen blir brukt.
- Bestillinger går alltid først: trengs plassen, losses overskuddet der skipet er. Overskudd teller ikke som
  arbeid når skipene fordeler seg på rutene.
- Plass til to av hver vare, fem med kontor (`TALL.plass`). Mer enn det gjør hendelsene ufarlige: da vant roboten
  som ignorerer alt, nesten hver andre runde. Byene ber også litt oftere om varer enn før (`behovSlutt` 1,75).
- I uåret sendes ikke korn som overskudd. Det som ligger i byene fra før, er bufferen.

## Runde 11: «Sild og salt», del 1 av den rolige utgaven

Eieren likte ideen om å begynne i det små: fire byer, og eleven setter opp produksjonen selv.
Dagens Hansaen er beholdt som «rask utgave». Den første planen var fire deler: 1 Sild og salt, 2 Østersjøen,
3 Nordsjøen, 4 Hansaen mot kongen. Hver del får sitt eget kartutsnitt.

- **To nivåer.** På kartet drar eleven veier mellom byene. Trykk på en by, eller zoom helt inn på
  den, og bykartet kommer opp. Der står tomtene, lageret og kaia.
- **Kjeden.** Skog gir ved. Ved gir salt i Lüneburg og tønner hos bøkkeren. Sild + salt + tønne gir
  saltsild. Silda kommer bare om høsten og råtner fort, så lagrene må fylles før den kommer. Det er
  fagregelen, og robotene `fraktSild` og `bareLubeck` passer på at den og Hamburg faktisk betyr noe.
- **Ingenting kan tapes.** Oppdrag i stedet for klokke, spillet lagres (`sildLagring.ts`), og den
  som går tom for penger, får litt av byrådet.
- **Filer:** `sild.ts` (regler, tilstanden er ren JSON), `sildBots.ts`, `sildScene.ts` (kart og by),
  `sildTegn.ts` (varer, bygg, bykart), `SildKapittel.tsx` (knapper og kort). `hansaKart.ts` maler nå
  begge kartene ut fra en `Kartpynt`.

## Runde 12: del 2 «Korn og is», og mer å gjøre i del 1

- **Deler.** `sildDeler.ts` beskriver hver del: kart, byer, bygg, priser, oppdrag, hjelpetekster og
  sluttfakta. En ny del er et nytt innslag der, et kartutsnitt i `scripts/nettverk-kart.mts`, pynt i
  `sildTegn.ts` og en robotplan i `sildBots.ts`.
- **Del 2.** Fagregelen er at havet stenger om vinteren. Kornet må ligge i Stockholm før det. Eleven
  trykker «Spar til vinteren», og da fylles lageret før noen får kjøpe. Roboten `sparerIkke` passer
  på at oppdraget ikke kan løses uten.
- **Noe å bruke penger på.** Bygg kan utvides i to trinn, og et rådhus gjør at folk betaler mer.
- **Rapport etter sesongen** sier hva som stoppet eleven. **Spådommer** varsler hvert tredje år.
- **Varer kan slås av** for en vei, så vogna ikke fylles med feil ting.
- **Årstider:** snø, isflak, løv, sildestimer og folk som bærer varene til kaia. Vinterlaget males
  én gang og legges over med gjennomsiktighet.
- Lagringen fra runde 11 leses ikke, fordi reglene er endret.

## Runde 13: del 3 «Ull og tørrfisk», og en runde med småting

- **Del 3.** Bergen, Hamburg, Brugge og London. Fagregelen er at fremmede byer tar halvparten i toll
  til eleven har kontor der. Byen må ha kjøpt 25 varer før den gir kontor, fordi hansaen fikk
  rettigheter av byer som trengte varene. Hvert tredje år er tollen enda høyere. Om høsten stormer
  det, og skipene går saktere.
- **Ekstramål:** tre i hver del, for den som vil spille videre. De gir ingen penger.
- **Bedre svar på «hva er flaskehalsen?»:** kortet for en vei sier hvor fulle farkostene går, og
  kortet for et bygg sier hvor mye av tida det arbeider.
- **Pek på en by**, og veiene som ikke går dit, tones ned.
- **Menyen** viser stjerner og hvor langt eleven er kommet. Stjernene beholdes ved ny start.
- **Musikk**: egen av-knapp som huskes. Se runde 20 nederst.
- **Oppstart:** kartet males én gang, etter at skrifta er lastet, og eleven ser en ventebeskjed.
  Med prosessoren bremset fire ganger tar det 5-7 sekunder. Vinterlaget males samtidig.

## Runde 14: del 4 og én sammenhengende zoom

- **Del 4 «Byene mot kongen»** (`konge` i `sildDeler.ts`). Skanør er stengt, og kongens skip tar halve
  lasten fra skip som må gjennom Øresund. Eleven får byene med seg ved å handle med dem, bygger kogger på
  skipsverftet (3 ved og 3 klede) og sender korn til Stralsund, der flåten ligger. Reglene er `krig` og
  `stopp` i `sild.ts`, tallene står i `TALL.konge`. En flåte uten korn presser ikke kongen, og roboten
  `utenMat` passer på at det forblir slik. Man kan ikke tape, bare bruke lengre tid.
- **Zoomen** er ett kamera hele veien. Bykartet ligger inne i det store kartet (`lite` og `iByen` i
  `sildScene.ts`), med myke kanter fra `malFlekk`. Byens kjennemerke tegnes alltid av `merke`, og
  `bykrymp` gir det samme størrelse på kartet og i byen der de møtes. `flyTil` i `lerret.ts` styrer
  farten som en fjær, så eleven kan snu midt i uten rykk. Bykart og bygg males på forhånd i `varmOpp`.
- **Katedralen** kan bygges i alle delene når oppdragene er løst, i tre dyre trinn. Den er et ekstramål
  og gir pengene en bruk til slutt.

## Runde 15: én reise, og elleve ulike byer

Eieren sa: «Byene ser veldig like ut inni. Hele spillet må være sømløst koblet sammen. Vi kan ikke glemme byene når
vi kommer videre til båtene.» De fire delene er derfor blitt fire kapitler i **én reise med én lagring**.

- **Alt blir med videre.** Byer, bygg, veier, skip og penger følger med inn i neste kapittel. Kameraet flyr inn i Lübeck,
  kartet byttes mens byen dekker skjermen, og så glir det ut over et større kart. Nye byer spretter fram.
- **Byene er motoren.** En by vokser når folk har fått det de trenger *og* eleven betaler (`voks` i `sild.ts`). Den gir
  nye tomter, flere hus og flere kunder. Hvert kapittel gir de gamle byene nye ønsker, og siste oppdrag
  («Hansaens gullalder») handler om alle byene. Byer som trenger noe for å vokse, får det før mette byer.
- **Hver by har sin plan** i `byPlan.ts`: vann, gater, tomter, kaier, husstil og omland. `byTegn.ts` maler dem.
  Lübeck er en øy mellom elver, Skanør en strand med telt, Stockholm holmer med broer, London har broa med hus på.
  Terningen kastes likt hver gang, så husene fra før blir stående når byen vokser.
- **Vestkartet er tett**, så varehylla vises der bare når eleven peker på byen eller zoomer inn. Skip tegnes under navnene.
- **Minne:** høyst seks bykart ligger klare. De males når eleven peker på byen.
- `start/*.json` er ferdigspilte reiser for den som vil rett til et senere kapittel. Skriptet lager dem med planleggeren.
- Tider for planleggeren: 4, 6, 4 og 7 år på kapitlene. Robotene som hopper over en hovedregel, blir hengende i
  kapittelet der regelen læres (`fraktSild`, `utenLager`, `utenKontor`, `utenMat`).

## Runde 16: folk i byene

Eieren sa: «Bygg videre på Kjøpmannen, og mer polish.» Spillet hadde byer og varer, men ingen mennesker.

- **Elleve personer, én i hver by**, og kongens mann. Alt om dem står i `folk.ts`: brevet, valget, takken og
  det sanne de lærer bort. Personene er diktet, `fakta` skal være sant. Ansiktene tegnes i `folkTegn.ts`.
- **Brev** kommer fra oppdrag 4 i kapittel 1, ett om gangen. Først kommer et lite ansikt i hjørnet, og brevet
  åpnes bare når eleven trykker. Ingenting haster: et nei betyr at personen spør igjen senere.
- **Bestillinger** (høyst to) hentes fra lageret i byen, én vare om gangen, og teller som vanlig salg. Byen trekker
  til seg varen den venter på (`savner`). Lønna kommer i tillegg, og den er halvparten større innen ett år.
- **Fem valg** der begge svar er mulige: penger nå, eller en venn. Et brev om isen eller krigen trekkes når det ikke
  passer lenger, men aldri mens eleven leser det.
- **Venner** betaler 10 % mer (`TALL.venn`). Venneboka viser hvem eleven har møtt.
- **På torget:** inne i byen står den som har skrevet, og vennen blir stående der. Varekortet viser at venner betaler bedre.
- **Balanse:** roboten `planlegger` lar alle brev ligge og skal klare reisen like godt som før. `hjelpsom` svarer på
  alt og skal få minst ni venner uten å bruke lengre tid.
- **Gamle lagringer** får et tomt `folk` når de åpnes.
- **Menyen** har havna i Lübeck bak kortene (`public/images/spill/kjopmannen-havn.webp`).

## Runde 17: kapittel 5 «Pels og sjørøvere»

Eieren sa igjen: «Bygg videre på Kjøpmannen, og mer polish.»

- **Novgorod** er byen lengst øst. Der gir klede pels og salt voks, så eleven må sende varer begge veier. Lübeck kjøper
  ikke pels: den skal videre til Hamburg, Danzig, Stralsund, Brugge og London. `venter` på et oppdrag sier hvor mange
  hver by skal ha, så byene underveis sender resten videre.
- **Sjørøverne** (`Rovere` i `sild.ts`) ligger i tre farvann (`FARVANN` i `sildDeler.ts`) fra oppdrag 2. De tar halve
  lasten på skip uten vakt. Et **vaktskip** kjøpes ved å trykke på veien. Det seiler fram og tilbake og jager ett
  skip hver gang det møter dem. Blir farvannet tomt, er det fritt for godt. Ingenting går tapt for alltid.
- **Et verft** fra kapittel 4 har fortsatt en jobb: det gjør vaktskipene billigere.
- **To nye folk:** Oksinja i Novgorod og sjørøveren Wulf, som vil ha betalt for å la skipene være.
- **Kartet:** `unna` i `scripts/nettverk-kart.mts` holder skipsveiene unna en by de ikke skal til (Visby).
- **Lista over ekstramål** ligger bak knappen sin her, også når oppdragene er løst. Ellers dekker den Novgorod.
- **Balanse:** roboten `utenVakt` skal bli hengende på oppdraget «Vaktskip». De andre bruker 5 til 7 år.
- **Gamle lagringer** får de nye varene og sjørøverne når de åpnes (`fyllUt`). De som var ferdige med kapittel 4,
  får knappen «Videre til kapittel 5».
- **Luft på kartet:** eieren ville ha mindre byer og mer pusterom. Byene krympes med navn og merker når hele kartet
  vises (`luft`), og skip og vogner følger med (`farkostst`). Treffområdet for trykk er like stort som før. Beløp
  som kommer tett, legges sammen til ett tall, og stiger under vekstpila.

## Runde 18: total gjennomgang

Eieren spurte om alt er pent, ryddig og intuitivt. Spillet ble gått gjennom som ny elev i 1366x633, vinduet en Chromebook
har når nettleseren tar sin plass.

- **Hånda.** Et råd (`hint`) kan ha med stedet det gjelder: `[tekst, by]` eller `[tekst, by, til]`. Gjør eleven ingenting i
  tre sekunder, peker en hånd på byen, tomta eller veien, eller den drar en ny vei. Nye kapitler bør ha med stedene.
- **Rådet følger eleven.** En beskjed forsvinner når eleven har gjort det den ba om (`banner` nulles i `gaaInn` og ved bygging).
- **Kort legger seg ved det de gjelder** og dekker minst mulig: `plasser()` i `SildKapittel.tsx` brukes av alle tre.
- **Starten** viser de to første byene tett på. Kommer en ny by utenfor utsnittet, glir kameraet ut.
- **Lav skjerm:** varelista står to og to, og byggelista får lavere rader, så ingenting havner under kanten.
- **Veien vinner over byen** når eleven trykker på den mellom to byer som ligger tett (`treff`).
- **Riving** må bekreftes. En by som er klar til å vokse, sier hvor mye som mangler.

## Runde 19: mobil og brettbar telefon

Under 900 px bredde eller 500 px høyde (`erSmal` og `useSkjerm` i `klasser.ts`) får reisen et eget oppsett.
Den vanlige Chromebook-skjermen er ikke endret.

- **Kartet er større enn skjermen** (`naerbilde`, `zMin` i `lerret.ts`). Eleven flytter det med én finger og klyper for å
  se alt. Lupa gjør det samme. Gjelder rådet et sted utenfor skjermen, glir kameraet dit én gang (`vistRaad`).
- **Byen fyller plassen som er igjen** (`bySkala`): alle seks tomtene synes. Varene ligger under byen når telefonen står,
  og til venstre når den ligger.
- **Ett kort om gangen** (`ark`): nederst når telefonen står, på motsatt side av det det gjelder når den ligger.
- **Topplinja** har penger, oppdrag, pause og fart. Lyd, musikk, fullskjerm og avslutt ligger bak en menyknapp.
  Kongen, sjørøverne, bestillinger, venner og ekstramål er små merker som åpnes med et trykk (`Merker`).
- Snus eller brettes telefonen, blir eleven der han eller hun var (`bliVed`).

Test alltid 390x844, 844x390, 344x882, 673x841 og 841x673 med ekte trykk.

## Runde 20 og 21: musikk og lyd

- Motoren er felles med Feltherren og ligger i `src/lib/spillyd/` (`lydbok.ts` og `dirigent.ts`). `nettverk/lydbok.ts` sier bare hvilke lyder dette spillet har.
- `lydbok.ts` eier all lyd i reisen: lyden av stedet (hav, by, vind, storm), korte effekter, fanfarer og av/på.
- `dirigent.ts` setter sammen musikken. Alle de elleve stykkene er bygd rundt **ett hovedtema** (spranget d-a, så c-b-a ned igjen), i ny takt, toneart og nye instrumenter.
- Hvert stykke er delt i biter på åtte takter, og hver bit i fire lag: `bunn` (akkompagnement), `tema`, `svar` (samme melodi, annet instrument) og `fyll` (orkester og trommer). Lagene skrus opp og ned mens biten spiller.
- `SildScene.stemning()` velger stykke og styrke (0 til 1): størrelsen på byen, antall veier, zoom, kongens makt, hvor mange sjørøvere som er igjen, årstid og storm. Pause og brev demper musikken.
- Skifter eleven sted, venter musikken i 2 sekunder og bytter så på neste taktstrek. Etter 5-7 biter er det litt stille, og så kommer et annet stykke.
- Skjer to store ting samtidig, spilles bare den største fanfaren, og musikken dempes imens.
- Lydene lages av `scripts/spill-lyd/kjopmannen_musikk.py` og `lag.py`, med samme orkester (MuseScore General, MIT) og lydmotor som filmene. De skriver filene i `public/audio/kjopmannen/`, `musikkplan.json` og `lydplan.json`. Ikke rediger planene for hånd.
- Et nytt stykke legges inn i `SUITER` i `kjopmannen_musikk.py`, og i `stemning()`. Bruk `tema_deler()`, så temaet er med.
- Bare de siste tre bitene ligger utpakket i minnet, i 32 kHz, så det går fint på en Chromebook.
- Den raske utgaven (`hansaScene.ts`) bruker fortsatt de enkle tonene fra `arcade/synth.ts`.

## Runde 22: en verden å se seg om i

Eieren ville ha en sømløs verden man kan drukne seg i, men som fortsatt er lett å forstå. Alt her er frivillig og
trengs ikke for å løse oppdragene.

- **Funn** (`funn.ts`, `funnTegn.ts`): 23 ekte steder ligger på kartene som blyanttegninger. Et trykk gir dem farge, en kort
  og sann historie og 15 mark. Ett sted om gangen glimter. Plassene regnes ut av `scripts/nettverk-kart.mts`
  (`kart/funn.json`), og `FLYTT` i `funn.ts` retter dem som ville ligget oppå en by, et navn eller en vei. Et nytt sted
  trenger lengde og bredde i skriptet, tekst i `funn.ts` og en tegning i `funnTegn.ts`. Funnene blir med til neste kapittel.
- **Reiseboka** (`Reise.tsx`) samler funn og venner. «Vis på kartet» flyr rett til stedet.
- **Bli med** (`bliMed` i `sildScene.ts`): et trykk på et skip eller en vogn, på kartet eller ved kaia, og kameraet følger
  med fra by til by (`folgMed` i `lerret.ts`). «Gå i land» går rett inn i byen når de er framme. Slik kommer eleven rundt
  uten å måtte innom menyer.
- **Folk svarer** (`snakk.ts`, `boble.ts`): trykk på noen i gata, så sier de hva byen mangler, eller småprater. Kjennemerket i hver
  by forteller sin historie. Annenhver replikk er til nytte, annenhver er småprat.
- **Brevet** åpnes rett fra ansiktet på kartet eller torget.
- Trykk går i denne rekkefølgen: brev, by, skip, funn, vei. Veikortet nås også fra skipet («Veien»).
- Høsten har et varmt lys, og det er måker over havna.

## Runde 23: roligere, ryddigere og raskere

Tilbakemelding fra eieren: spillet ba om ting som ikke gikk an å lage ennå, de siste kapitlene var kaotiske, og det gikk tregt.

- **Ingen ber om det umulige.** `kanLages(vare)` i `sild.ts` sier om en vare går an å lage nå. Brev, bestillinger, folk i
  gata, varelista og behovene til byen spør den. Trenger byen noe som kommer senere, står det i panelet. Ekstramål kan ha
  `kan`, og vises først når de går an å nå. Simuleringen stopper et brev som ber om noe umulig.
- **Roligere tempo** (`tempo`, `skipfart`, `vognfart` og `last` på hver `Del`): fra kapittel 2 går farkostene saktere, men tar mer. Tid
  som vises for eleven, må gjennom `sek()`.
- **Transporten går inn bak byene**, er mindre, og viser bare den største varen til eleven peker eller zoomer. Salget
  samles til ett tall per by noen sekunder om gangen på de store kartene.
- **Skip bare på havet:** flåten og skip som ligger i isen, får plass med `plasserPaaSjoen`, som sjekker mot kysten.
- **Alle veier** (`Veier.tsx`): tabell der eleven kjøper og selger, stopper varer og sender vakt. Spillet står stille imens.
- **Vaktskip** sendes fra lista over sjørøvere. `vaktvei` velger veien med flest skip.
- **Kornet til vinteren** spares av seg selv i Stockholm fra høsten til havet stenger (`sparer`). Knappen er borte.
- **Fart:** kart, snø, steder og veier tegnes til ett lag som gjenbrukes (`lagNokkel` og `tegnLag`). Endrer du noe som ligger
  stille på kartet, må det med i nøkkelen. Varer, vogner, kjølvann og bynavn er ferdige bilder. Går det tregt likevel,
  slår `lett` seg på: annethvert bilde, lavere oppløsning og mindre pynt.

## Den åpne verdenen (etappe 1 i `docs/kjopmannen/PLAN.md`)

Ingen kapitler. Eleven begynner i Lübeck, får fem oppdrag som viser hvordan alt henger sammen, og velger så sine egne mål.
36 byer ligger i tåka, fra Trondheim til Aleksandria. Frøet bestemmer hva byene kan lage, hvilke ambisjoner som tilbys, og hva som hender, så to verdener blir ulike.

**Reglene er bygd oppå `sild.ts`, ikke skrevet på nytt.** `Verden` arver `Sild`, og `VerdenScene` arver `SildScene`. Det sparte
mye arbeid og gir den åpne verdenen alt reisen har. Rivaler (etappe 2) trenger `eier` på veier og skip, og da må kjernen deles opp.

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
| `lagring.ts` | Tre plasser i nettleseren (`nettverk-verden-1` til `3`). Gamle reiser flyttes ikke over |

- **Tida står stille** mens et kort er oppe. Kortene dekker hele kartet, så ingenting kan bygges bak dem.
- **Omdømme:** et holdt løfte gir alltid litt, et brutt løfte tar litt. En grad eleven har fått, kan ikke mistes.
- **Pris:** får folk mye av en vare, synker prisen. Trykk på en vare i lista for å se hvem som kjøper, og for å si «ikke selg her».
- **Kameraet er elevens** etter starten. Rådene peker, men flytter aldri kartet. Bare en ny by henter kameraet.
- **Langt ute** blir veiene til handelsårer, tykkere jo mer som går der, og farkostene skjules.

### Storbyene (etappe 2a)

Alle 36 byene er hele byer i liten skala: opptil 18 tomter i fem bydeler, 150 til 280 hus som kommer ett for ett, og store
byggverk. Lübeck er tegnet for hånd. De andre 35 lages av oppskrifter i `storbyer.ts` og `sorbyer.ts`. Reisen bruker fortsatt de gamle
bykartene (`byPlaner.ts`).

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
  noen forteller om en by i sør (`storreKart` i `verdenScene.ts`, `settFelt` i `lerret.ts`). Kartet regnes ut av `npx tsx scripts/nettverk-kart.mts verden`. De gamle byene må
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

## Fart

Alt dette er gjort for at spillet skal gå jevnt på en Chromebook. Ta vare på det:

- **Kartet over verdenen er ferdige bilder.** `ferdigkart.ts` henter en liten oversikt først, og så flisene rundt det
  eleven ser. Endrer du `hansaKart.ts`, pynten eller kartet, må `node scripts/nettverk-kartbilder.mjs` kjøres. Kapitlene
  maler fortsatt kartene sine selv.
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
