# Feltherren - blueprint

Rute: `/oving/feltherren`. Kode: `src/features/feltherren/`.

Et strategispill der eleven lærer ekte militær taktikk ved å bruke den. Forbilder: *War of Dots*
(enkelt kart, dra for å gi ordre) og *Total War* (hærsammensetning, moral, flanker).

## Kjernen

**Det eleven skal kunne etter 15 minutter:** forklare hvorfor en mindre hær kan slå en større, med
minst to ekte grunner (sted, sammensetning, flanke, falsk flukt, reserve).

**Løkka:** se hva fienden har → velg sted, kjøp hær og still opp på selve kartet → led slaget → få
vite i én setning hvorfor det gikk som det gikk → prøv igjen med samme oppstilling.

**Eleven skal spille seg god, ikke lese seg god.** Derfor:

- Landskapet fyller hele skjermen, uten ramme. Det males et stykke forbi kartet (`UT` i
  `stiler/felles.ts`), så det rekker til alle skjermformer. Knappene ligger oppå, langs kantene.
- En hånd viser grepet. Én beskjed om gangen, på noen få ord, og neste kommer når den er gjort.
  Testen stopper beskjeder på mer enn 34 tegn.
- Tida står stille til eleven har prøvd det nye. Bommer eleven, kommer hånda tilbake av seg selv.
- Marka svarer: ord som spretter opp («Bakfra!», «De flykter!»), støv og lyd (`effekter.ts`,
  `lyd.ts`). Lyden lages i nettleseren og kan skrus av.
- Historien bak slaget ligger bak én knapp etter slaget, for den som vil vite mer.

**Utseendet** er et modellandskap med tinnsoldater (`stiler/modellbord.ts`, `feltherren.css`). Fire
andre stiler ble prøvd. De ligger i git-historikken (commit 56970ad).

**Regelen alt annet følger:** dum taktikk skal tape, og riktig taktikk skal vinne. Det er en test,
ikke et håp. `feltherren.test.ts` lar roboter spille hvert slag begge veier. `triks.test.ts`
gjør planen bare én gang, slik en elev gjør, og også det skal holde i Hastings og Cannae.

## Slagene

| Slag | Lærer bort | Dumt: taper | Klokt: vinner |
| --- | --- | --- | --- |
| Rytterne kommer (oppdiktet) | Velg hær etter fienden | Sverd og bue | Spyd |
| Stirling bru 1297 | Velg stedet | Åpen slette, eller stå på åsen | Halvsirkel ved brua |
| Hastings 1066 | Lokk fienden ut | Rett opp bakken, eller vente | Piler, falsk flukt, ryttere |
| Azincourt 1415 | La terrenget jobbe | Ut i gjørma | Bueskyttere og spyd bak gjørma |
| Cannae 216 f.Kr. | Omringing | Rett fram | Midten holder, rytterne bakfra |
| Fritt slag | Alt sammen, uten råd | | |

Tre stjerner: vinn, ha halve hæren igjen, og **bruk det slaget lærer bort** (måles i simuleringen).

## Reglene i simuleringen

- **Mot** avgjør, ikke antall døde. En avdeling flykter når motet svikter, og frykten smitter.
- **Vinkel:** slag i siden tar 1,8 ganger så mye mot per tapte mann, i ryggen 2,6 ganger. Den som er
  opptatt framme, snur seg ikke mot en ny fiende.
- **Støt:** ryttere som har løpt seg opp i fart, knuser det de treffer, men ikke spyd forfra.
- **Terreng:** høyde (slår hardere, skyter lenger), skog (skjul, vern mot piler), myr (sakte), bru
  (bare noen få kan slåss).
- **Krefter:** slitne folk slår svakere. Derfor lønner en reserve seg.

Tallene bor i `enheter.ts`, reglene i `sim.ts`, fiendens hode i `ki.ts`, slagene i `slagene.ts`.

```bash
VIS=1 npx vitest run src/features/feltherren              # seire per robot
SPOR=cannae npx vitest run src/features/feltherren        # stillingen hvert tiende sekund
```

## Legge til et slag

1. Kart i `terreng.ts` og slag i `slagene.ts` (budsjett, fiender, plan, mål, historie).
2. To roboter i testen: én dum som skal tape, én klok som skal vinne og nå målet.
3. Juster budsjettet til begge stemmer. Usikre historiske tall skal stå som usikre.

## Forenklinger vi vet om

- Hærene er små og bygd av de samme fire avdelingene i alle tidsaldre.
- Forsyninger, vær, ordrer som kommer for sent fram, og forhandlinger er ikke med.
- Krig er ikke bare taktikk. Historien etter slaget forteller hva det kostet.

## Mulige neste steg

- **Felttog:** flere slag på et kart, der tapene følger med videre og hæren må ha mat.
- **Norske slag:** Stiklestad 1030 og Fimreite 1184.
- **To mot hverandre:** to elever på samme skjerm eller via PIN, som Quiz Battle.
- **Oppgaver i artikler:** lenke fra Normandie-, Roma- og korstogsartiklene.

## Styring

- Dra fra en avdeling: tegn veien den skal gå. Slutt på en fiende for å angripe.
- Dra på marka med noen valgt: de stiller seg langs streken eller buen (`formasjon.ts`).
- Dra på marka uten noen valgt: velg flere. To raske trykk velger alle av samme slag.
- Tida står nesten stille mens eleven tegner. Ledige avdelinger hjelper naboen av seg selv.

## Militærskolen (`skolen.ts` og `ovelser.ts`)

Tretti korte brett før de store slagene, i fem kapitler på seks (`KAPITLER`). Reglene for et brett
står i `skolen.ts`, selve brettene i `ovelser.ts`.

1. **Rekrutt**: gå, sving, styre to grupper, angrip, to mot én, bakfra.
2. **Soldatene**: hvem slår hvem, ri rundt spyd, piler, livvakt, og det første lille slaget.
3. **Hæren**: på rekke, velge ett slag soldater, hold stand, reserve, vokte siden, fire mot fire.
4. **Marka**: bakke, gjørme, bru, skog, lokke, og et slag der marka avgjør.
5. **Feltherre**: her er det ingen hånd. Først stille opp en ferdig hær, så kjøpe med lite gull, velge
   sted, og til slutt alt på én gang mot ti avdelinger. Dette er vanlige `SlagData` med feltet
   `skole`, så eleven møter de samme knappene som i de store slagene.

Hvert kapittel slutter med et lite slag eleven styrer fritt (`kamp: true`). Roboter i `skolen.test.ts`
viser at den som bruker det kapittelet lærte bort, vinner, og at den som sender alle rett fram, taper.
Hvert kapittel gir en ny grad. På menykartet er kapitlene leire, med én prikk for hver øvelse.

Testene bruker den samme klassen, og viser at hvert brett kan klares ved å gjøre det hånda viser. I
bakfra, spyd og hest, «Nå du!» og øverst viser de også at den som overser poenget, ikke klarer det.

I fritt slag får eleven mindre gull etter to og fire seire.

Marka rundt øvelsene er en leir (`leir: true` på kartet) med telt, bål og halmdukker. Det er bare
pynt og påvirker ikke slaget. Skogen i kanten bytter plass fra brett til brett (`KANTER`), så
brettene ikke ser like ut. Åsene er ellipser i simuleringen, men tegnes med ujevn kant.

## Runden etter fullskjerm

- **Tempo:** `tempo.ts` lar klokka gå opptil 2,6 ganger så fort når hærene marsjerer langt fra
  hverandre og eleven ikke holder på med en ordre. Straks noen nærmer seg, er farten vanlig igjen.
- **Varsel:** `vurder.ts` sier hvordan et angrep vil gå mens eleven drar streken over fienden.
- **Triks:** hvert slag har `triks`, en plan på to-tre korte råd med piler på kartet. Eleven får den
  tilbudt etter et tap, og kan åpne den med lyspæra.
- **Grader:** `grader.ts` gjør stjernene om til grader, fra rekrutt til feltherre.
- **Azincourt:** gjørma gjør folk slitne og tette mål for piler. Den som går ut i den, taper.
- **Øvelsene Piler og Bakhold** gjør eleven klar for slagene. Et angrep ut av skogen tar 24 mot.
- **Stemning:** skyskygger, kveld over Hastings, trommer, piler som blir stående i marka, og sakte
  film når et slag avgjøres.

## Se slaget om igjen, og Hold stand

- **Opptak (`opptak.ts`, `Reprise.tsx`):** hele slaget kan ses på nytt med spoling. Kurven viser hvem som
  hadde overtaket, og spillet peker på øyeblikket det snudde.
- **Hold stand:** avdelingen setter skjoldene sammen. Den tåler mer forfra, men slår svakere og går ikke.
- **Strek over fienden er et angrep:** hver avdeling tar den fienden den ville stått oppå.

## Felttoget (`felttog.ts`, `FelttogKart.tsx`)

Hannibals krig mot Roma, 218-202 f.Kr.: fem etapper på et kart over Middelhavet. På hver etappe velger eleven
mellom to veier, og valget bestemmer mat, helse og hvilket slag det blir.

- **Samme hær hele veien.** Tapene følger med. Avdelinger som overlever, får erfaring (tre nivåer).
- **Gull** etter hvert slag går til nye avdelinger. De gamle kan ikke selges.
- **Mat** er det eleven betaler for hvile. Går den tom, mister hæren krefter og mot.
- **Et tap** spilles om igjen med den samme hæren. Ingen må begynne på nytt.
- **Bakholdet ved Trasimenersjøen** bruker planen `marsj` (`ki.ts`): romerne går i kø uten å se seg om, og de
  bakerste skjønner det sist. Står eleven synlig når slaget begynner, blir det et vanlig slag.
- **Slutten** sier hva som skjedde på ekte: Hannibal tapte ved Zama.

`felttog.test.ts` spiller hele felttoget på begge veiene med hæren roboten faktisk har igjen. Klok spilling
skal klare hvert slag, og rett fram skal tape. Kystlinja i `middelhavet.ts` er generert fra
kartdataene i `public/data/world/`.

## Vær og årstid

`vaer` på kartet er bare til øyet: `snoe` (Alpene, Trebia), `taake` (Trasimenersjøen) og `hete` (Cannae, Zama).
Marka og trærne males i `modellbord.ts`, og snøen og tåka ligger i `Vaer.tsx`. Trege maskiner slår av været selv.

## Mobil og fold

- Eleven kan gå nærmere, opptil 2,6 ganger (`Kamera` i `bord.tsx`): musehjul, knip med to fingre,
  forstørrelsesglasset eller `+`, `-` og `0`. To fingre, høyre museknapp og piltastene flytter kartet.
  Tegner eleven mot kanten av skjermen, følger kartet med.
- I øvelsene rammer kameraet selv inn der det skjer (`rammeFor` i `Slagmark.tsx`), og rammen vokser om
  noen går ut av den. Zoomer eleven selv, er det eleven som bestemmer.
- Slåss noen utenfor bildet, viser en rød pil ved kanten hvor (`tegnUtenfor`).
- Under spillet ligger lyd, musikk og fullskjerm bak ett tannhjul. Pause vises bare der tida går av seg selv.
- Musikken er et trommekorps: skarptrommer, tammer og stortromme bærer, og melodien ligger lavere
  (`korps` i `scripts/spill-lyd/musikk.py`). Bitene som heter `trommer-`, er nesten bare trommer.
  Hver bit har sin egen trommerytme og en styrkekurve (`drakt` og `kurve`), så musikken svinger mellom
  nesten stille og full kraft. `bygg` vokser alltid opp til `topp`, og etterpå kommer gjerne `stille`.
  `velgBit` i `src/lib/spillyd/dirigent.ts` passer på rekkefølgen, og bygger oftere opp når det skjer mye.
- Landskapet males i tre former (`skjerm.ts`): vanlig, høy (åpen fold og nettbrett, sideforhold
  under 3:2) og bred (telefon på siden, over 2:1). Slik vises hele kartet, og marka når ut til kantene.
- På høye skjermer ligger knappene på rad over kartet, og valgene i felttoget under det.
- Smal telefon på høykant får skiltet «Snu telefonen». Slaget står stille så lenge.
- Eleven kan åpne eller lukke folden midt i et slag. Marka males på nytt, og slaget går videre.
- En finger treffer en avdeling innenfor 24 piksler, uansett hvor lite kartet er.
- Sjekk disse målene når noe endres: 667×331, 844×390, 882×344, 829×690, 690×829 og 1366×650.

## Å flytte hele hæren

- Flere valgte beholder plassen i forhold til hverandre (`flokkTil`). Mot kanten av kartet flyttes hele
  flokken innover, og ingen får samme plass (`spre`). Eleven ser rammene der hver avdeling havner.
- En strek fra den ene enden av hæren til den andre er en rekke, også når den starter på en soldat
  (`langsHaeren`). Dette gjelder bare i slagene. På skolen er øvelsene bygd rundt de enkle reglene.
- Står begge hærene stille i sju sekunder, vises oppdraget igjen i fem sekunder.
- Vinnerne jubler et par sekunder før resultatet kommer.

## Å hjelpe hverandre

- Avdelinger som får ordre sammen, er en flokk (`samleFlokk`). Blir én av dem angrepet, stopper resten av
  fotfolket innenfor 95 enheter og hjelper (`hjelpFlokken`). Bueskytterne stanser, rytterne rir videre, og de
  som er på vei bort, snur ikke. Etterpå går alle videre dit de skulle.
- Fiender med planen `hold` hjelper naboen sin også (`ki.ts`). Ellers kunne én strek vinne Hastings.
- `flokk.test.ts` og roboten `enStrek` i `felttog.test.ts` passer på at én strek med hele hæren ikke holder.

## Utseendet på marka

- `sol` i `modellbord.ts` lyssetter åsene fra oppe til venstre. Høydekurvene ligger svakt oppå.
- `malEng` maler strå og blomster. Trekronene er satt sammen av dusker med lys og skygge.
- Fanene vaier i åtte ferdigtegnede bilder (`VIFT`), soldatene bytter bein når de går, det slår gnister der
  det kjempes, og sola blinker i elva (`glitre`).
- I slagene følger kameraet hærene når ingen er valgt (`foelg`). Det venter mens eleven sikter.
