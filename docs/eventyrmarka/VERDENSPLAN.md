# Eventyrmarka: verdensplanen

Status: godkjent av eieren 30. desember 2026. Steg 1, grunnmuren, er lagt ut 30. desember 2026, sammen med de fire første oppdragene på Skogkanten. «Prosjektet» leder utviklingen videre. Start i del 11, «Her tar du over».

**Les denne før du bygger noe i Eventyrmarka.** Den sier hvor eleven er på hvert nivå, hva som finnes der, og hvorfor eleven drar videre. Er en annen plan uenig med denne, gjelder denne. Koden ligger i `src/features/taakelandet/`.

**Hele ideen:** Du reiser gjennom landet, fra leirplass til leirplass. Hver av dem har det du trenger for å spille videre der: folk, oppdrag, riktige monstre og riktige materialer. Verkstedene er spredt, så elevene får bruk for hverandre. Når du er ferdig, er det noe du trenger og ikke kan få der. Det ligger på neste sted.

![Reisen gjennom landet, tegnet på det ekte kartet](reisekart.png)

Vi kaller hvert slikt sted en **base**. Alle basene ligger på steder som alt finnes på kartet. Ingen steder eller veier må flyttes.

**Hva som er fast, og hva som er åpent:**

| Fast. Endres bare av eieren                             | Åpent. Bestemmes når basen bygges               |
| ------------------------------------------------------- | ----------------------------------------------- |
| Rekkefølgen på basene, og nivåene deres                 | Hvilket utstyr du får eller lager på hvert sted |
| Hvilket land hovedmaterialet kommer fra                 | Nye materialer, og hva de brukes til            |
| At hver base har alt i del 5, og reglene i del 6        | Folk, historier og oppdrag                      |
| At noe du trenger, alltid ligger i neste område (del 4) | Hva den tingen er                               |

## 1. Det vi lærer av Dun Morogh

| I WoW                                                       | Hos oss                              |
| ----------------------------------------------------------- | ------------------------------------ |
| Coldridge Valley: lukket startsted der du lærer å spille    | **Øya**, som finnes                  |
| Kharanos: den første lille landsbyen                        | **Klokkeheim**, som finnes                 |
| Vest i sonen, så øst i sonen                                | **Åsene** i øst, så **Elva** i vest  |
| Ironforge: storbyen midt i sonen, som du kommer tilbake til | **Mørkvard**, mellom Klokkeheim og Elva   |
| Loch Modan: neste sone, gjennom et pass                     | **Storskogen**, langs veien fra Elva |

Fire ting gjør at det flyter der, og de er reglene våre også:

1. **Kort mellom alt.** Oppdragene ligger rundt basen, og du er innom den ofte.
2. **Sonen har en rekkefølge.** Du går ut i én retning, kommer hjem, og blir sendt i en annen.
3. **Noen sender deg videre med navn på den du skal til.** Du lurer aldri på hvor du skal nå.
4. **Storbyen er et sted du besøker mellom sonene.** Du bor ikke der.

## 2. Slik er det i dag

Målt i koden 30. desember 2026.

- **Alt skjer i Klokkeheim.** Banken og alle seks mesterne med de 54 prøvene er bare der. Alle de fire store historiene begynner i Klokkeheim eller like utenfor muren.
- **Landsbyene finnes nesten aldri.** Spillet kan tegne benker, marked og skyss på ti andre steder. Men stedet må være fritt for monstre, og folk må ha flyttet inn. Vi kjørte tjenerens egne regler i tolv prøveverdener, uten at elevene hjalp til. Tårnskogen og Krateret var tatt hele tida, Passet 72 % og Skogkanten 54 %. Bare Elva var åpen mer enn halve tida.
- **Målene hopper fra nivå 15 til 60.** Etter Haugkallen får du «Følg et av de tre lysene». De tre er Rimkallen på nivå 60, Glokallen på nivå 80 og Tåka.
- **Prøvene sender deg feil.** Embla ber om jern fra Passet når gravingen din er nivå 12. Ulvene og trollene der er på nivå 35 og oppover. Oda ber om is fra Isen, der de er rundt 50.
- **Du får ikke bedre våpen eller rustning på rundt 20 timer.** Kobber hører til nivå 5, og jern finnes først i Fjellet på nivå 35. Skogen gir bare en sekk, og Kysten bare olje til krukkene.
- **Faller du langt ute, våkner du i Klokkeheim** eller hjemme på tomta. Fra Krateret er det over 13 minutter å gå tilbake.

**Noe er alt riktig.** Skogkanten, Tårnskogen og Rotdypet har de nivåene vi vil ha, nok monstre og mye silke. Dalen er også nær. Der er det folkene og oppdragene som mangler.

## 3. Reisen

Timene er kamp med 120 slåtte i timen, som i `PLAN-fare-og-utstyr.md`. Farten er ikke målt i spillet ennå. Nivåene går litt over i hverandre, så du alltid kan dra litt før eller litt etter.

| Nr  | Base           | Nivå  | Timer her | Ferdig etter | Du henter                 | Du lager (eksempler)                 | Det store til slutt                |
| --- | -------------- | ----- | --------- | ------------ | ------------------------- | ------------------------------------ | ---------------------------------- |
| 0   | **Øya**        | 1     | -         | -            | tre, stein, siv           | steinredskap, sekk, båt              | Seilet tilbake fra tussene         |
| 1   | **Klokkeheim**       | 1-6   | 0,4       | 0,4          | kobber, leire, urter      | kobbersverd og redskap, krukker      | Kong Krimskrams og Haugen          |
| 2   | **Åsene**      | 5-10  | 0,8       | 1            | kobber, skinn             | hjelm og skjold av kobber, skinnsekk | Den første store leiren            |
| 3   | **Elva**       | 9-14  | 1,4       | 3            | siv, urter, leire, fisk   | kobberbrynje, sterk mat              | Haugkallen (15)                    |
| 4   | **Skogkanten** | 13-18 | 2         | 5            | silke                     | noe av silke, vandresekk             | Rothulen                           |
| 5   | **Tårnskogen** | 17-23 | 4         | 8            | silke, _harpiks_          | et våpen fra Skogen                  | Barkeborgen (25)                   |
| 6   | **Rotdypet**   | 22-30 | 8 \*      | 16           | _mørkved_, silke          | _bue eller stav av mørkved_          | _Det som bor under røttene_        |
| 7   | **Havna**      | 22-30 | 8 \*      | 16           | fett, havfisk             | olje, tette klær for sjøen           | Smuglerhula, og skipet             |
| 8   | **Revet**      | 29-36 | 9         | 25           | _rav_, fett               | noe med rav                          | Vrakborgen (37)                    |
| 9   | **Passet**     | 35-45 | 18        | 43           | jern                      | jernsverd og redskap av jern         | Frostgapet (46)                    |
| 10  | **Fossen**     | 44-52 | 19        | 62           | mye jern                  | hjelm og skjold av jern              | _Det bak fossen_                   |
| 11  | **Isen**       | 51-59 | 19        | 81           | iskrystall, jern          | ringbrynje, varme klær               | Rimkallen (60)                     |
| 12  | **Askeveien**  | 57-65 | 27        | 108          | varmestein                | glosverd og gloredskap               | Slaggverket (65)                   |
| 13  | **Krateret**   | 64-72 | 31        | 139          | varmestein, _gloglass_    | glohjelm og gloskjold                | _Kraterets hjerte_                 |
| 14  | **Glohavna**   | 71-79 | 36        | 175          | varmestein, _lavaperle_   | glorustning, _skip som tåler lava_   | Glokallen (80), tilbake i Krateret |
| 15  | **Sørtåka**    | 78-85 | 35        | 211          | stjernemalm               | stjernesverd                         | Spinnerborgen (85)                 |
| 16  | **Østtåka**    | 84-90 | 32        | 243          | stjernemalm, _tåkesølv_   | hjelm og skjold av stjerne           | _Ny_                               |
| 17  | **Nordtåka**   | 89-95 | 35        | 278          | stjernemalm, _nattmalm_   | stjernerustning                      | _Ny_                               |
| 18  | **Vesttåka**   | 94-99 | 30        | 308          | stjernemalm, _morgenmalm_ | _mesterverket ditt_                  | «Det som bor i Tåka»               |

_«Du lager» er eksempler. Hele lista med nivåer står i [`PLAN-utstyr.md`](PLAN-utstyr.md). Kursiv er nytt og bare et forslag. Resten finnes i spillet, men ikke alltid på det stedet. \* Rotdypet og Havna deler de samme åtte timene. Du velger én, eller gjør litt av begge._

**Hvorfor Rotdypet og Havna er side om side:** Nivå 22 til 30 er første gang du velger vei selv. Klassen sprer seg, og den som begynner på nytt, får noe annet. Begge fører til Revet.

**Tåka går rundt hele kartet, og slutter i vest.** Det siste av de tre lysene er alt i Vesttåka. På veien kommer du gjennom landene du begynte i, og ulvene som skremte deg på nivå 14, er ingenting nå.

### Slik er timene fordelt

De tre første basene tar tre timer. De sju siste tar 227 av de 308. Det følger av at spillet skal ta 300 timer, og det betyr to ting:

- **Vi bygger fra starten og utover.** Alle elever møter Dalen. Få når Glohavna det første året.
- **De siste basene trenger mye mer innhold enn de første.** Etter nivå 35 kan ikke en base leve av én runde med oppdrag. Den må ha festning, store leirer, handel og byggeprosjekter som er gøy flere ganger.

## 4. Dyttet videre

Du kan alltid gå hvor du vil. Ingen dør er låst fordi nivået ditt er for lavt. Likevel skal fem ting si «på tide å dra» omtrent samtidig:

1. **Utstyret.** Den neste tingen du vil lage, trenger noe som bare finnes i neste land.
2. **Monstrene.** Svake monstre gir lite, så nivåene går sakte. Det er slik i dag.
3. **Oppdragene tar slutt.** Folk på basen trenger deg bare så lenge nivået passer. Etterpå sier de: «Vi klarer oss nå. De trenger deg i Havna.»
4. **Noen sender deg.** Etter det store til slutt får du et brev eller en ting til en person med navn på neste base. Første vogn dit er gratis.
5. **Du ser det.** Fra basen, eller fra toppen ved siden av, ser du merket på neste sted: tårnet i skogen, seilene i Havna, røyken fra Krateret.

### Farlige veier

Mellom basene ligger noen og venter på veien: tusser bak en stokk, glosoer som har rotet opp bakken, beinhauger som er drauger, ulver som følger deg inne mellom trærne, edderkopper som slipper seg ned, eller et troll. Stedene bytter hver halvtime og er like for alle. Du kan alltid se et varsel før du er framme.

- Den første dagen er veiene trygge, og nær Klokkeheim og basene er de alltid trygge.
- De kommer bare når de er høyst to nivåer over deg, og aldri når du har lite liv eller er midt i en historie.
- Lager du et nytt sted ved en vei, skal det fredes i `ledig()` i `regler/bakhold.ts`.

Tussene skal ikke være svaret overalt. Trenger du fiender et sted, velg den som gir en annen kamp:

- Glosoa stormer rett fram. Gå ett skritt til siden, så løper hun forbi og blir stående og pese. Treffer hun en vegg eller et tre, blir hun svimmel. Hun kommer først fra nivå 3.
- Draugen er treg, men faller i en haug og reiser seg igjen til du knuser haugen. Ligger det beinhauger i bakken, våkner de når noen løper forbi. Den hører til ved kysten, i vann og i gamle graver.

### Familier og varianter

Hver fiende hører til en familie (kroppen og lynnet), og de fleste er en variant av den. Varianten har eget navn,
egen farge og pynt, og ett angrep som bare den har. Familiene er tusse, ulv, edderkopp, troll, gloso, draug, ork,
gjenferd, orm og steinfolk.

- Variantene står i `regler/slekter.ts`, én linje hver: land, nivå, hvor seig den er, og angrepet. Angrepene står i
  `regler/knep.ts`, og hvordan de ser ut i `scene/knepsyn.ts`. En ny variant er en ny linje sist i lista, for
  rekkefølgen går over nettet.
- Hvem som bor hvor, bestemmes av `HVEM` i `regler/streif.ts` og `BOR` i `regler/reir.ts`. Tusser streifer ikke ute i
  landet. Fra Fjellet og utover er det orker som eier de store leirene.
- Angrepet viser på bakken hvor det treffer, og det skal alltid gå an å gå unna. `slekter.test.ts` og
  `balanse.test.ts` passer på det for alle variantene.
- De som kaster noe, trekker seg litt unna igjen. Et gjenferd som er gjennomsiktig, tar halv skade. Et steinfolk som
  sover, tar dobbel.

### Flokken slåss sammen

Er de to eller flere, omringer de deg (`regler/taktikk.ts`). Noen få slår om gangen, og resten venter på tur rundt deg.
Kasterne står bak, høvdingen lar de andre gå først, og en såret ulv, tusse eller edderkopp trekker seg unna én gang.
Skyter du på dem fra langt hold, løper de i sikksakk mot deg og kommer fra flere kanter. `paaLikt` bestemmer hvor mange
som slår samtidig, så det er tallet å skru på hvis flokker blir for lette eller vanskelige.

### Alltid noe å slåss mot

Ute i landet står det små grupper på en til tre fiender omtrent hver 30. meter, også rett utenfor Byen
(`regler/streif.ts`). De er lavest nivå nær Byen og følger nivået på stedet. Gruppene ser litt kortere enn andre
fiender, så eleven velger selv om hen går bort til dem.

- Veiene, basene, tomtene, gårdene, gruvene, hulene og historiene er fredet. Lager du et nytt sted utenom disse,
  skal det inn i `opptatt()` i `regler/streif.ts`, eller i `HISTORIESTEDER` i `regler/tomter.ts`.
- Er en gruppe slått, er plassen tom i fire minutter.

### Fra land til land

| Fra → til           | Hva du mangler                     | Slik kommer du dit                                                                             |
| ------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| Øya → Klokkeheim          | Fastlandet                         | Båten du bygger. Finnes                                                                        |
| Dalen → Storskogen  | Silke, til utstyr du ikke har ennå | Veien fra Elva, 4 minutter. Innom Mørkvard først                                              |
| Storskogen → Kysten | Fett og olje                       | Tilbake til Mørkvard, og på **flåte ned elva** til Havna                                      |
| Kysten → Fjellet    | Jern                               | Båt fra Revet hjem til Mørkvard, og så nordover forbi Klokkeheim. Du er nivå 36, og folk husker deg |
| Fjellet → Ildlandet | Varme. Jern sprekker i kulda       | **Tunnelen** fra Isen til Askeveien. Den er en hule du må gjennom                              |
| Ildlandet → Tåka    | Stjernemalm                        | Veien fra Glohavna til Sørtåka, 6 minutter                                                     |
| Rundt i Tåka        | Det siste metallet i hvert område  | Vogn eller vinge                                                                               |

**Fjellet ligger fire minutter fra Klokkeheim, og det er bra.** Du ser det første dag, og kommer dit på nivå 35. Før kunne du gå rett inn uten å skjønne det. Der Fjellet begynner, står det en vakt og et skilt med «Nivå 35», og tallet over monstre som er mye sterkere enn deg, er rødt.

## 5. Hver base skal ha

Dette er sjekklista. En base er ikke ferdig før alt er på plass.

1. **Det daglige:** bål eller gryte, arbeidsbenk, bank, skyss og en som kjøper det du har. Ovn, smie og de store verkstedene er bare noen steder. Se del 6.
2. **Et trygt sted å våkne.** Faller du, våkner du på den nærmeste basen du har vært på, eller hjemme hvis det er nærmere.
3. **Minst tre folk med navn**, og én av dem har hovedhistorien der.
4. **En hovedhistorie og minst fem andre oppdrag.** Hovedhistorien og minst halvparten av de andre krever at du lager noe som brukes i oppdraget. Etter nivå 35 trengs det flere.
5. **Oppdrag i to retninger.** Først ut én vei, så hjem, så ut en annen.
6. **Riktige monstre.** Minst 25 reir på riktig nivå under tre minutter unna.
7. **To materialer du trenger nå**, med minst 30 steder å hente dem under to minutter unna.
8. **En ny ting å lage** som du kan bruke resten av spillet.
9. **Noe du bare kan gjøre her.** Kappløp på flåte, isfiske, en lyktevakt om natta.
10. **Noe stort til slutt**, og noen som sender deg videre.
11. **Et merke du ser på lang avstand**, og sin egen farge, sitt eget lys og sin egen musikk.

**Oppdragene bør gi rundt en tredel av nivåene.** Da slipper du å slå den samme ulven i timevis, og oppdragene viser deg hele området.

**Reglene for torget gjelder alle baser:** Alt du bruker, har god plass rundt seg, og ingenting du bruker, står i et telt. Se `PLAN-byen.md`, del 4.

### Slik starter et oppdrag

_Eieren vil at folk, hendelser, spor og ting skal starte oppdragene, og godkjente reglene her 30. desember 2026. De fire oppdragene på Skogkanten følger dem. De andre basene har ingen oppdrag før de får sine egne._

Ingen oppdrag velges fra en liste. De starter på en av disse fire måtene:

1. **Noen trenger deg.** En person med navn har et problem du kan se. Personen roper, vinker eller kommer mot deg.
2. **Noe skjer.** Du er der når det går galt: noen løper inn porten, klokka ringer, en vogn velter.
3. **Du ser et spor.** Blod i snøen, et hull i et garn, et fotavtrykk som er for stort. Følger du det, er du i gang.
4. **Du finner en ting.** Et monster mister noe som ikke er dets, eller det ligger noe rart i en kiste. Noen kjenner den igjen.

Regler:

- **Hver base bruker alle fire**, og hovedhistorien starter aldri med at noen bare står og venter.
- **Du må ikke lete i blinde.** Den som trenger deg, kan ses eller høres fra plassen. Går du forbi et spor to ganger, sier noen noe om det.
- **Et spor eller en ting venter på deg.** Bare det som skjer med én gang, kan du gå glipp av, og da kommer det igjen.
- **Ingen småjobber.** Ingen ber deg hente ti av noe eller slå åtte monstre. Hvert oppdrag har en person, en historie og noe som er annerledes etterpå.
- **Ingen nyheter.** Det som betyr noe, ser du der det skjer: monsterleiren og gården som er tatt, på kartet, og prisen i butikken.

**Eierens regel for alle oppdrag:** Eleven lager noe som en del av selve oppdraget, og tingen løser problemet i historien.

**Slik er det på Skogkanten.** Bruk det som mål på hvor godt et oppdrag skal være, ikke som mal for hva det handler om:

| Start    | Hva som skjer                                                                                    | Hva eleven lager  |
| -------- | ------------------------------------------------------------------------------------------------ | ----------------- |
| Hendelse | Hoggeren Gunnhild løper inn bjørneporten med spindelvev på seg. Vetle henger i et tre.           | En fakkel         |
| Spor     | En stokk mangler i stabelen. Slepesporet fører til trollungen Rusk, som bygger sitt første hus.  | En dør            |
| Ting     | En edderkopp mister en liten støvel med navnet «Tiril». Gamle Aslak blir stille når han ser den. | En lykt           |
| Person   | Kokken Borgar rører i en tom gryte og later som. Etterpå spiser alle sammen.                     | En stor gryte mat |

**En tråd til Tåka:** Tiril er søsteren til Aslak. Hun gikk inn i tåka for seksti år siden, og er fortsatt fem år. Når lykta henger, kommer det små spor under den: én bar fot og én med sko. Tråden er åpen, og skal få svar når Tåka bygges.

### Basene skal alltid være der

Før kunne monstre ta hele landsbyen, og da forsvant benkene for alle. Slik er det nå:

- **Selve basen kan aldri tas.** Den har palisade og vakter, og ingen monstre får tak i deg der.
- **Monstrene tar det rundt.** De slår leir ved veien inn, og prisene stiger. Vogna går fortsatt, men koster det dobbelte. Med få elever inne er de fleste stedene tatt det meste av tida, så en vogn som stoppet, ville nesten aldri gått. Å jage dem er et oppdrag for alle.
- **Trafikken gjør basen større.** Den får flere hus og mer pynt når mange er der, men alt du trenger, står der fra første dag.
- **I Tåka bor det ingen.** Der er basen en leir med lyktevakter som holder tåka unna.

## 6. Verksteder og handel

Eieren vil at **handel mellom elevene skal være en sentral del av spillet**, med en stor felles markedsplass slik som Grand Exchange i Old School RuneScape. Derfor kan ikke alle baser ha alt. Detaljene får sin egen plan. Dette er det verdensplanen trenger:

### Hvem har hvilke benker?

| Sted                      | Hva du kan gjøre der                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| **Alle baser**            | Lage mat, fylle krukker og sy enkle ting. Hente fra banken                               |
| **Klokkeheim**                  | Alle de vanlige benkene, for her lærer du dem                                            |
| **Ett sted i hvert land** | Ovn, smie og landets **storverksted**. Bare der kan landets eget materiale gjøres ferdig |
| **Hjemme på tomta**       | De vanlige benkene du har bygd selv. Aldri et storverksted                               |

Forslag til storverksteder: vevstue på Skogkanten, trankokeri i Havna, jernverk på Passet, glosmie på Askeveien, stjernesmie i Sørtåka. De ligger på den første basen i landet, så du ser dem med en gang. Fra de andre basene i landet er det rundt fem minutter å gå tilbake, unntatt i Tåka, der det må gå vogn.

Silke blir altså til silketøy på Skogkanten. Silketøyet kan sys til en kappe på en vanlig benk, eller selges til en som smir i Fjellet.

### Handelshallen

- **Én hall for alle.** Du legger ut det du vil selge eller kjøpe, og prisen du vil ha. Handelen skjer også når du er logget av.
- **Du må til hallen for å legge ut noe.** Pengene og varene kan du hente i banken på alle baser. Prisene ser du hos den som driver markedet på hver base.
- **Den ligger i Mørkvard.** Til byen er bygd, ligger den i markedshuset i Klokkeheim.
- **Folkene i hallen kjøper og selger også**, men til dårlige priser. Da går det an å handle når få elever er inne, og ingen blir sittende fast.

### Reglene som gjør at handel og reisen passer sammen

1. **Utstyr har et nivåkrav.** Du kan kjøpe et jernsverd på nivå 20, men ikke bruke det før nivå 35. Ellers kjøper elevene seg forbi hele landet.
2. **Det du lager sent, trenger noe fra tidlige land.** En stjernerustning trenger også silke og skinn. Da har den nye eleven noe de beste vil betale for, og de tidlige basene blir aldri tomme.
3. **Ting blir brukt opp.** Mat, krukker og byggevarer finnes i dag. Det trengs mer, ellers blir hallen full og alt blir billig.
4. **Hallen tar en liten avgift**, så penger også forsvinner ut av spillet.
5. **Alt kan skaffes alene.** Handel er raskere, aldri nødvendig. Spillet skal kunne fullføres alene.
6. **Det beste fra festninger og kjemper kan ikke selges.** Det viser hva du har klart.
7. **Oppdrag som sier «lag», må du lage selv.** Oppdrag som sier «skaff», kan du kjøpe til.

### Pengesluk

Eieren vil at penger skal forsvinne ut av spillet mange steder, så prisene ikke løper løpsk.

Lagt ut 1. januar 2027: slitasje på utstyr som smeden reparerer, og klær og hår som koster mer for hver gang.

**Bestilt 1. januar 2027**, alle fire, etter hvert:

1. Skyss som koster penger.
2. Pynt til hus og tomt.
3. Rom på vertshuset.
4. Fôr til ridedyr.

Skyss og pynt bygges først.

## 7. Tomtene

_Godkjent av eieren 30. desember 2026. Nybyggerfeltet og grendene ved Åsene, Elva og Skogkanten er bygd. Resten av grendene, perlene, leia og eiendomsmarkedet er ikke bygd ennå._

**Kort sagt:** Vi sprer tomtene, men samler dem i små grender ved basene. Da er noen steder finere enn andre, og du har likevel naboer.

**Slik er det i dag:** Hver elev har én tomt på 36 ganger 36 meter. Det er 16 på Nybyggerfeltet øst for Klokkeheim og 12 i hver av grendene ved Åsene, Elva og Skogkanten. Blir det fullt ved Klokkeheim, åpner grendene i reserve, 16 stykker spredt i Dalen med 12 tomter hver, én om gangen. Den første tomta koster 60 kobber, eller ingenting etter tre prøver. Å flytte koster 60 kobber, og huset blir med. De som tok tomt et annet sted før dette kom, bor der fortsatt, så lenge huset ikke står i veien for noe.

**Ingen tomt får stå i veien** (eieren 31. desember): verken oppdrag, fiender, huler, gruver, gårder eller veier. `iVeienFor` i `regler/tomter.ts` bestemmer hva som er i veien. Står et hus der, flytter tjeneren det gratis til den nærmeste ledige plassen når den starter, med alt på, og eleven får vite hvorfor. Det gjelder også hus som står i veien for noe vi bygger senere.

- **Alle på ett sted** blir livlig, men alle tomtene er like, og basene ute i landet blir tomme.
- **Hvor som helst** gir frihet, men husene står alene, og de kan havne der vi skal bygge noe.

### Tre slags tomter

| Slag              | Hvor                                               | Hvor mange          | Pris                                  |
| ----------------- | -------------------------------------------------- | ------------------- | ------------------------------------- |
| **Nybyggertomta** | Et felt like ved Klokkeheim                              | Alltid nok til alle | Den første er gratis. Kan ikke selges |
| **Grendetomt**    | En grend like utenfor hver base                    | Rundt 8-16 per base | Kjøpes og selges mellom elevene       |
| **Perle**         | Ett og ett sted: en øy, en klippekant, ved en foss | Rundt 20 på kartet  | Bys ut. Den som byr mest, får den     |

**Dette gjør en tomt fin:** utsikt, vann å fiske i, god jord, kort vei til et storverksted, og hvor mange som går forbi. Det siste kan gi penger, for andre kan betale for å bruke benkene dine. Det finnes alt i spillet. En fin tomt gjør deg aldri sterkere i kamp.

### Reglene for eiendomsmarkedet

1. **Alle har alltid et hjem.** Nybyggertomta kan ingen ta, og det går aldri tomt.
2. **Én tomt om gangen.** Ingen kan kjøpe opp hele grenda.
3. **Huset blir med når du flytter.** Du selger plassen, ikke det du har bygd.
4. **Salget går gjennom Handelshallen**, så ingen blir lurt. Den tar en liten avgift.
5. **Grendetomter og perler har en liten leie.** Den forsvinner ut av spillet, og gjør at de fineste stedene blir brukt.
6. **Er du borte lenge, blir plassen ledig.** Huset ditt pakkes ned hos Torkel, og du kan sette det opp igjen på nybyggertomta. Vi teller dager i verden, som står nesten stille i feriene.
7. **Hver ny base gir nye tomter.** Den som begynner sent, får også sjansen til noe fint.

**Ute i villmarka** kan du fortsatt sette opp et telt for natta, men ikke bygge hus. Det er den ene friheten vi tar bort. De som alt bor der, får bli.

## 8. Det folk i Klokkeheim gir fra seg

Mesterne blir i Klokkeheim og lærer deg begynnelsen. Resten av prøvene gis av nye folk på basene. En prøve du har klart, er fortsatt klart.

| Base       | Får disse prøvene                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------ |
| Klokkeheim       | De første hos alle seks. Alt med tomta di: hus, koselige ting, åkre, tårn og borg                |
| Åsene      | Hjelm og skjold av kobber, skinnsekk, Solbakken, fell et tre oppå et monster                     |
| Elva       | Dalgrotta og Haugkallen, mat til vaktene, olje- og frysekrukkene som ikke trenger noe langt unna |
| Skogkanten | Åtte silke, vandresekken                                                                         |
| Tårnskogen | Tøm tre hemmelige huler                                                                          |
| Havna      | Fem fisker fra havet, olje og ild, selg silke og fett                                            |
| Passet     | Åtte jern, jernsverd, spreng ti steiner, jern til skipet i Havna (tar deg tilbake)               |
| Fossen     | Full drakt av jern                                                                               |
| Isen       | Iskrystaller, Rimkallen                                                                          |
| Askeveien  | Ti varmesteiner, våpenet som gløder                                                              |
| Krateret   | Glokallen                                                                                        |
| Sørtåka    | Smi noe av en stjerne, glasuren som aldri slokner                                                |
| Mørkvard  | Varer fra fem land, storsekken, gullfisken, kongens gjestebud, ta et sted tilbake                |

**De fire store historiene blir der de er.** Krimskramshula og Haugen hører til Klokkeheim. Brutrollet og Bryllupet ligger på veien vestover, og passer mens du er på vei til Elva.

**Målene på skjermen** følger basene. Etter Haugkallen kommer «Gå til Skogkanten og finn …», og så én base om gangen. De tre lysene blir stående som det du ser i det fjerne, og hvert lys blir et mål først når du er i landet det ligger i.

### Utstyret: mange flere plasser

Figuren får **16 plasser**, slik som i WoW. I dag er det sju: hjelm, klær, skjold, sekk, våpen, øks og hakke. De nye er skuldre, bukser, støvler, hansker, belte, kappe, amulett og to ringer, og «klær» blir til brynje. Hver plass gjør én ting, og alltid den samme. Hva hver base gir, hva det koster og hvordan det forsterkes, står i [`PLAN-utstyr.md`](PLAN-utstyr.md). Den er godkjent av eieren 30. desember 2026, men ikke bygd.

**Det hjelper flyten.** Med fem metaller og få plasser får du sjelden noe nytt. Det er derfor det er tomt mellom kobber og jern. Nå gir hver base noen deler, også i Skogen og på Kysten, der det ikke er noe metall.

Dette gjelder for alt nytt utstyr:

- **Hver base gir noe bedre til minst to plasser**, og minst én av tingene lager du selv.
- **Ingen base fyller alt.** Det skal alltid være en plass der neste land har noe bedre.
- **Noe lages, noe finnes, noe får du.** Store ting til slutt på en base gir noe du ikke kan lage.
- **Det synes på figuren**, så andre ser hvor langt du er kommet.
- **Summen må passe nivået.** Flere plasser skal ikke gjøre deg sterkere enn monstrene er regnet ut for. `balanse.test.ts` passer på det.

## 9. Mørkvard i denne planen

Byplanen (`PLAN-byen.md`) står, men byen får en tydelig rolle.

- **Den er stoppet mellom landene.** Fra Dalen til Skogen, fra Skogen til Kysten og fra Kysten til Fjellet går du gjennom den.
- **Der finner du det som er felles for alle nivåer:** Handelshallen, mesterprøvene på tvers av landene, arena, fester og Underbyen.
- **Den har ikke vanlige oppdrag for nivået ditt.** Trenger du noe på nivå 24, er det på Rotdypet eller i Havna.
- **Du kommer dit rundt nivå 12.** Du går forbi porten på vei til Elva, og blir bedt inn etter Haugkallen.
- **Den bygges etter Skogen og Kysten.** Bygger vi den først, får vi en ny og finere by der alt skjer, og fortsatt ingenting utenfor.

## 10. Hva hvert sted mangler

Reir og steder å hente ting er talt innen 900 meter, som er to og et halvt minutt å gå. Reirene er talt på nytt etter steg 1.

| Base       | Monstrene i dag                       | Materialer i dag                    | Det viktigste som mangler                                                                                                                 |
| ---------- | ------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Klokkeheim       | 82 reir, nivå 1-11                    | 61 kobber, 32 leire, mye urter      | Å gi fra seg oppdrag                                                                                                                      |
| Åsene      | 95 reir, nivå 3-10                    | 73 kobber, mye urter                | Folk, historie                                                                                                                            |
| Elva       | 76 reir, nivå 5-14, og 22 mot Kysten  | 38 siv, 19 kobber, 17 leire         | Folk, historie, mer leire                                                                                                                 |
| Skogkanten | 104 reir, nivå 13-20                  | 1054 silke                          | Det store til slutt, og utstyr av silke. Bygd: fire oppdrag, og «Huset som forsvant» til slutt, med Rothulen, sjefen Nøstemor og et belte |
| Tårnskogen | 90 reir, nivå 17-24                   | 952 silke                           | Det samme, og et nytt materiale                                                                                                           |
| Rotdypet   | 96 reir, nivå 22-29                   | 931 silke                           | Det samme, nytt materiale, og noe stort til slutt                                                                                         |
| Havna      | 32 reir, nivå 22-31, og 9-13 mot Elva | Nesten ingenting                    | Alt. Tomt mellom reirene                                                                                                                  |
| Revet      | **22 reir**, nivå 29-35               | Nesten ingenting                    | Alt. Tomt mellom reirene                                                                                                                  |
| Passet     | 36 reir, 20 av dem på nivå 35-45      | 299 kobber, 100 jern, 90 is         | Flere monstre på nivå 35-45                                                                                                               |
| Fossen     | **12 reir**, nivå 44-51               | 158 jern, 328 kobber                | Mange flere monstre                                                                                                                       |
| Isen       | **28 reir**, nivå 51-58               | 223 jern, 100 is                    | Flere monstre                                                                                                                             |
| Askeveien  | 96 reir, nivå 57-71                   | 918 varmestein                      | Folk, historie                                                                                                                            |
| Krateret   | 50 reir, nivå 64-72                   | 599 varmestein                      | Nytt materiale                                                                                                                            |
| Glohavna   | 74 reir, nivå 67-78                   | 740 varmestein                      | Nytt materiale, festning eller hule                                                                                                       |
| Tåka, alle | 82-94 reir, nivå 78-99                | rundt 650 stjernemalm på hvert sted | Noe eget i hvert område. Landskapet er likt i alle                                                                                        |

**Fjellet er svakest.** Der skal du være i 56 timer, og det er færrest monstre av alle. **Tåka** har nok av alt, men de fire områdene er for like.

## 11. Rekkefølgen

Hvert steg kan legges ut alene, og gjør spillet bedre med en gang.

1. **Grunnmuren.** Alle basene står alltid, med det daglige fra del 5 og et sted å våkne. Nivåene følger basene. Vakt og skilt ved Fjellet. _Uten dette hjelper ingen av de andre stegene._ **Lagt ut 30. desember 2026.**
2. **Den røde tråden.** Målene leder fra base til base, og prøvene flytter ut. Nå finnes hele reisen, men tynt.
   _Før steg 3 må handelsplanen være klar. Utstyrsplanen er godkjent. De henger sammen: det folk vil ha på seg, er det de handler med._
3. **Dalen ferdig:** Åsene og Elva med folk, historier og sitt eget. Vi lærer her hva en god base er, på de stedene alle elever kommer til.
   Åsene er bygd: «Varden som lyver», ulven i flokken og Halvard, med ni kamper og sjefen Gneisten. Stedene, trinnene og replikkene står i `regler/aasfolk.ts`, det som skjer i `hendelser/aasene.ts`, og det som er felles for historier i en base i `regler/fortelling.ts` og `hendelser/fortelling.ts`. En ny base bygges på samme måte.
   Elva er bygd: «Krukkene som kom flytende», båten Lomvi og Berta og ringen, med sjefen Anders. Stien går ned til en brygge med pottemaker. Stedene og replikkene står i `regler/elvfolk.ts`, det som skjer ute i `hendelser/elva.ts`, og det som skjer med Jon nede i Dalgrotta i `hendelser/jon.ts` (bølgene i `regler/jonsflokk.ts` styres av tjeneren når flere er inne).
4. **Storskogen** (de fire oppdragene på Skogkanten er bygd): Skogkanten, Tårnskogen, Rotdypet, og det første utstyret herfra. Nå er det to land med ulike varer, og **Handelshallen** åpner i markedshuset i Klokkeheim.
5. **Kysten:** Havna og Revet, og flåten.
6. **Mørkvard**, etter byplanen.
7. **Fjellet**, med tunnelen.
8. **Ildlandet.**
9. **Tåka.**

Etter steg 3 spiller vi hele Dalen fra start til slutt og måler tida. Stemmer ikke timene, retter vi tallene i del 3 før vi går videre.

### Her tar du over

**Neste:** Steg 2, den røde tråden. Så handelsplanen og steg 1 i utstyrsplanen (nye plasser), og så steg 3. Eieren godkjenner planene og forslag til oppdrag før de bygges.

**Dette står igjen etter steg 1:**

- 12 baser bruker fortsatt den felles ringen og ligner på hverandre. Skogkanten, Tårnskogen, Rotdypet, Havna og Passet har fått sitt eget utseende.
- Alle baser unntatt Skogkanten mangler oppdrag. Ingen der sender deg videre til neste base ennå.
- Gresset stikker opp gjennom gulvet i naustet i Havna.
- Passet og Fossen har for få monstre.
- Vi har ikke sett om noen elever alt har tomt ved en av de nye monsterleirene, 62-170 meter fra en base. Tomtene ligger bare på tjeneren.
- Tårnskogen har formen sin, men ingen historier ennå. Tre er godkjent 31. desember 2026: «Skogen som går om natta», «Klokka som holdt dem i ro» og «Trollmora på brua». Slutten på «Huset som forsvant» sender med vilje ingen dit før de er bygd.
- Oppdragene på Skogkanten er spilt gjennom med hurtigspoling i nettleseren, av én spiller. De er ikke prøvd av to samtidig, og ikke på en ekte Chromebook eller telefon.

**På vent:** Vertshuset du kan gå inn i, passer best i steg 3, som vertshus på Åsene eller Elva. Tomta til Mørkvard og plassen rundt basene er fredet fra steg 1, så ingen nye elever bygger der. Grendene kommer sammen med hver base, og eiendomsmarkedet sammen med Handelshallen.

## 12. For den som bygger

**Før du lager noe nytt, svar på dette:** Hvilken base hører det til? Hvilket nivå er eleven på? Hva henter og lager eleven? Hva fører det til? Har du ikke svar på alle fire, hører det ikke hjemme ennå. Nytt innhold legges ikke rundt Klokkeheim.

**Tenk klatring hver gang** (Eirik 1.1.2027). Alt nytt skal ta hensyn til klatring og ha noe knyttet til den: en vei opp, noe å hente i høyden, eller en snarvei. Sjekk også at det nye ikke kan hoppes over ved å klatre, og at knappen «Klatre» ikke kommer der den ikke skal. Klatreveiene står i `regler/klatreveier.ts`.

**Hold planen oppdatert.** Når en base er ferdig, retter du radene i del 3 og 10. Endrer du et nivå eller en ressurs, endrer du det her i samme commit.

- **Steder og veier:** Ikke endre rekkefølgen i `STED` eller `VEI` i `regler/kart.ts`. Verden på tjeneren er lagret etter numrene, og svingene på veiene regnes ut fra dem. Nye reisemåter (flåte, båt, tunnel) legges utenfor de to listene.
- **Nivåene:** `nivaVed` i `regler/nivaer.ts` bruker basene i det samme landet: lavest på basen og langs veien, høyest lengst ute, og jevn overgang mellom to baser. Rundt en festning er nivået nær festningens eget. Festninger, huler og gårder har faste tall. `LAND.fra` og `LAND.til` må stemme med basene, og en test passer på det.
- **Basene:** `regler/baser.ts` har én rad per base: nivå, varer, verksted og neste base. Kartet, skyssen og `nivaVed` leser derfra. `regler/baseplan.ts` bestemmer hvor ting står, og `scene/basetegning.ts` tegner det. `baser.test.ts` går gjennom det daglige, avstandene, leirplassene og reirene for hver base. Hovedperson, historie og det store til slutt kommer når hver base bygges ferdig.
- **Utseendet på basene:** Hver base skal ha sin egen form og sine egne bygg som passer stedet. Ikke bruk den samme ringen eller de samme husene to steder. Tingene kan stå tett, så lenge du kan gå til alle, og folk og benker ikke står oppå hverandre. `baser.test.ts` passer på det. Skogkanten, Rotdypet, Havna og Passet har sin egen fil i `scene/baser/`. Resten bruker fortsatt den felles ringen i `scene/basetegning.ts`, og skal få sin egen fil på samme måte.
- **Oppdrag:** Se på Skogkanten. `regler/skogfolk.ts` har stedene, trinnene, replikkene og lønna. `hendelser/skogen.ts` spiller det av, og `scene/skogfolk.ts` og `scene/skogdeler.ts` tegner det. `skogfolk.test.ts` passer på at stedene kan nås, at ingen linje er over ti ord, og at tingene kan lages. Hvor langt eleven er kommet, ligger i `sp.gjort['skog:…']`. Gi hver base sin egen historie, ikke de samme fire på nytt.
- **Kamper i et oppdrag:** `leder.spillEgen(kort, scene, sted)`. Kortet må stå i `EGNE_KORT` i `regler/scener.ts`, og manuset i `regler/manus.ts`, ellers sier tjeneren nei.
- **Monsterleirene:** `LEIRPLASS` i `regler/kart.ts` er ett fast punkt ved en vei inn til hver base. `w.stengt[i]` betyr nå at monstrene ligger der, ikke at basen er borte. `w.hus` styrer bare hvor mange hus basen har. Gårdene i Dalen blir fortsatt tatt og reist igjen, i `lagGaarden` i `scene/steder.ts`.
- **Å våkne:** `vaknested` i `samfunn.ts` gir den nærmeste basen du har vært på, eller tomta di hvis den er nærmere. `gjort['her:3']` sier at du selv har vært på sted 3. I `steder` står også steder en mester bare har fortalt om.
- **Skyssen:** `skyss` i `samfunn.ts` går til alle steder i `steder`, og koster det dobbelte når det ligger en leir ved veien.
- **Prøvene:** Behold id-ene (`prove:smed5`). Bare den som gir dem og kravet om nivå endres. `MESTER` og `provesteder.ts` regner med at alle står i Klokkeheim. Den som alt har tatt en prøve, beholder den.
- **Flere plasser:** `utstyr` er i dag ett tall fra 0 til 5 for hver plass, og det lagres og sendes til tjeneren. Nye plasser må ha en standardverdi, så gamle lagringer og en gammel nettside tåler dem. Skal det finnes flere ting på samme trinn, holder ikke ett tall per plass.
- **Handel:** Elever kan bytte direkte med hverandre og handle i Handelshallen i Klokkeheim (`regler/bytte.ts`, `regler/hallen.ts`). Bare ting som kan ligge i bunke, kan byttes. Utstyr og oppdragsting kan ikke det. Det som gjenstår av tryggheten: Tjeneren setter tak på hvor fort pengene vokser, men sjekker ikke hver ting i sekken (`cloudflare/taakelandet/LESMEG.md`). En elev som kan programmere, kan lage seg gjenstander. Det går for én klasse, men før mange fremmede spiller sammen, må tjeneren eie banken og vite hvor tingene kommer fra. Spiller du alene uten tjener, er hallen stengt.
- **Tomtene:** De faste plassene står i `regler/tomter.ts`, og `hvorforIkkeTa` sier om en av dem er ledig. Tjeneren spør om det samme og holder på én per elev. `kanLigge` sjekker plassene mot terreng, vei, funn og historier, og `tomter.test.ts` blir rød hvis noe nytt legges oppå en tomt. Et nytt fast sted skal også inn i `iVeienFor`, så gamle hus der blir flyttet. En ny grend er én rad i `GRENDER` og et punkt i `GRENDEMIDT` i `regler/skog.ts`. `regler/flytting.ts` flytter huset når noen bytter tomt. Klossene følger tomta, men møbler og benker har plass i verden og må flyttes like langt (se `PLAN-byen.md`, del 10). Den samme flyttingen trengs til Mørkvard.
- **Tunnelen:** En hule har én inngang i dag. Den må kunne ha to. Underbyen trenger det samme.
- **Oppskriftene** på smiing stopper på nivå 37, mens ferdigheten går til 99. Det er plass til mye i Tåka.
- **Tjeneren:** Alt i `regler/` på `main` legges ut på tjeneren av seg selv. Nye nivåer flytter styrken på monstre for alle samtidig, så steg 1 må prøves alene først. Ingen base trenger mer trafikk til tjeneren enn i dag, og vi blir på gratisnivået.

## 13. Det vi ikke vet ennå

- Om 120 slåtte i timen stemmer. Hele tidsplanen i del 3 hviler på det tallet.
- Hvor lang tid oppdragene tar ved siden av kampen.
- Hvor mange reir Fjellet tåler på en Chromebook.
- Hva den nye planen for gruver og crafting sier. En annen chat lager `PLAN-crafting.md`, og den lå ikke i repoet da dette ble skrevet. Materialene i del 3 må samkjøres med den før steg 1.
- Om elevene sprer seg for mye når få er inne. Går det galt, samler vi dem med store hendelser på én base om gangen.
- Hvor mange elever som har tomt i dag, og hvor. Det avgjør hvor stort nybyggerfeltet må være.
- Hvor mange elever som må være inne før handelen lever av seg selv.

## Andre planer

- [`PLAN-utstyr.md`](PLAN-utstyr.md): utstyrsplasser, malm, forsterking og edelsteiner. Godkjent, ikke bygd.
- [`PLAN-fare-og-utstyr.md`](PLAN-fare-og-utstyr.md): nivåer, leirer, festninger og balanse. Bygd.
- [`PLAN-byen.md`](PLAN-byen.md): Mørkvard og torget i Klokkeheim. Torget er bygd.
