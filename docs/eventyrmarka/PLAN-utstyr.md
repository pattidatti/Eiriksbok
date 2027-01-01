# Eventyrmarka: utstyr, malm og forsterking

Status: godkjent av eieren 30. desember 2026. Steg 1 er bygd. Koden ligger i `src/features/taakelandet/`.

Hvor eleven er på hvert nivå, står i [`VERDENSPLAN.md`](VERDENSPLAN.md). Den gjelder foran denne.

**Hele ideen:** Figuren får 16 plasser i stedet for 7. Hver base gir noe nytt til minst to av dem, malmen brukes til å lage og forsterke det, og monstrene blir omtrent like vanskelige som i dag.

## Plassene

Hver plass gjør én ting, og alltid den samme. Støvler gir fart, enten de er av skinn eller stjerne. Da trenger eleven aldri å regne på hva som er best.

| Plass              | Hva den gir                            | På det meste                      | Ny?        |
| ------------------ | -------------------------------------- | --------------------------------- | ---------- |
| Hjelm              | Vern                                   | 20 % av alt vern                  |            |
| Skuldre            | Vern                                   | 12 % av alt vern                  | Ny         |
| Brynje             | Vern                                   | 30 % av alt vern                  | Var «klær» |
| Bukser             | Vern                                   | 18 % av alt vern                  | Ny         |
| Skjold             | Vern                                   | 20 % av alt vern                  |            |
| Våpen              | Skade                                  | Som i dag, litt mer etter nivå 75 |            |
| Støvler            | Du løper fortere                       | +8 %, fortsatt saktere enn en ulv | Ny         |
| Hansker            | Du hogger og hakker fortere            | +20 %                             | Ny         |
| Belte              | Flere krukker og mer mat i hver stabel | 20 i stedet for 10                | Ny         |
| Kappe              | Mer pust til å klatre, rulle og sveve  | +30 %                             | Ny         |
| Amulett            | Mer liv                                | +6 %                              | Ny         |
| Ring 1 og ring 2   | Det steinen i ringen gir               | +3 % hver                         | Ny         |
| Øks, hakke og sekk | Som i dag                              | Som i dag                         |            |

Armbånd og avstandsvåpen fra WoW er ikke med. Armbånd synes nesten ikke på figuren, og eieren har bestemt at man bruker ett våpen om gangen. Sverd, spyd, slegge og bue deler derfor den samme våpenplassen, og finnes på de samme nivåene.

Hatter og kapper velger du på plassen de hører til, som utseende. De legger seg utenpå, og gir ingen styrke. Ny pynt gis bare for noe som er vanskelig: borger, kjemper, huler, store historier og mesterne.

## Styrken

Flere plasser gjør deg ikke sterkere, for vi deler opp det samme vernet i flere biter. I dag gir klær 30 vern i kobber. Nå blir det 15 fra brynja, 9 fra buksene og 6 fra skuldrene.

**Hver ting har et nivå.** Nivået sier når du kan ta den på, og hvor god den er. Vernet for et helt sett følger tallene spillet har i dag, og vokser jevnt mellom dem:

| Nivå på utstyret     | 5   | 12  | 30  | 50  | 75  | 99         |
| -------------------- | --- | --- | --- | --- | --- | ---------- |
| Vern for hele settet | 25  | 49  | 89  | 127 | 186 | 230 (nytt) |

Dette er prøvd med den samme prøve-eleven som `balanse.test.ts` bruker, i 60 kamper per tall. «Vanlig» har utstyr tre nivåer under sitt eget. «Best» har alt på sitt eget nivå, forsterket helt, med amulett og to røde ringer.

| Nivå | Fire ulver, i dag | Fire ulver, vanlig | Åtte ulver, i dag | Åtte ulver, vanlig | Åtte ulver, best |
| ---- | ----------------- | ------------------ | ----------------- | ------------------ | ---------------- |
| 12   | 73 % liv igjen    | 66 %               | 42 %              | 28 %               | 58 %             |
| 22   | 59 %              | 73 %               | 16 %              | 30 %               | 46 %             |
| 35   | 67 %              | 61 %               | 26 %              | 31 %               | 38 %             |
| 55   | 71 %              | 68 %               | 27 %              | 33 %               | 44 %             |
| 75   | 69 %              | 71 %               | 38 %              | 31 %               | 43 %             |
| 99   | 70 %              | 75 %               | 34 %              | 39 %               | 48 %             |

For den vanlige eleven er kampene omtrent som i dag fra nivå 17 og oppover. Den som har det aller beste, får det litt lettere, men åtte ulver koster fortsatt rundt halve livet. Det dumpe området rundt nivå 22, der utstyret i dag er for gammelt, blir jevnere.

**De første nivåene må rettes før bygging:** På nivå 5 er tre nivåer bak veldig mye. Der vinner den vanlige eleven bare 23 % av kampene mot åtte ulver, mot 97 % i dag. Det første utstyret må derfor komme fort, eller gi litt mer.

Tallene gjelder ulver. Troll, sjefer, krukker og ekte elever er ikke prøvd med det nye utstyret.

## Hva hver base gir

Det blir 63 ting, og 46 av dem lager eleven selv. Tallet bak er nivået. Navnene er forslag, og kan endres når basen bygges.

| Base           | Nivå  | Du lager                                                 | Du får eller finner                           |
| -------------- | ----- | -------------------------------------------------------- | --------------------------------------------- |
| **Byen**       | 1-6   | Skinnbelte (4), kobbervåpen (5)                          |                                               |
| **Åsene**      | 5-10  | Kobberhjelm (7), kobberskjold (8), skinnstøvler (8)      | Hansker fra høvdingen i den store leiren (10) |
| **Elva**       | 9-14  | Kobberskuldre (10), kobberbukser (11), kobberbrynje (12) | Amulett fra Haugkallen (14)                   |
| **Skogkanten** | 13-18 | Silkekappe (14), silkehansker (16)                       | Belte fra Rothulen (18)                       |
| **Tårnskogen** | 17-23 | Våpen med harpiks (18), barkskuldre (20)                 | Barkeskjoldet fra Barkeborgen (23)            |
| **Rotdypet**   | 22-30 | Brynje av mørkved (24), silkebukser (26)                 | Ring fra det som bor under røttene (30)       |
| **Havna**      | 22-30 | Hette av oljet skinn (24), sjøstøvler (26)               | Kappe fra Smuglerhula (30)                    |
| **Revet**      | 29-36 | Ravamulett (30), ravring (32), hansker (33)              | Belte fra Vrakborgen (36)                     |
| **Passet**     | 35-45 | Jernvåpen (36), jernskuldre (39), jernstøvler (42)       | Kappe fra Frostgapet (45)                     |
| **Fossen**     | 44-52 | Jernhjelm (45), jernskjold (47), jernbukser (49)         | Ring fra det bak fossen (52)                  |
| **Isen**       | 51-59 | Ringbrynje (52), varme hansker (54), belte (56)          | Amulett fra Rimkallen (59)                    |
| **Askeveien**  | 57-65 | Glovåpen (58), glostøvler (61)                           | Skuldre fra Slaggverket (65)                  |
| **Krateret**   | 64-72 | Glohjelm (65), gloskjold (67), gullring (69)             | Kappe fra Kraterets hjerte (72)               |
| **Glohavna**   | 71-79 | Glorustning (72), globukser (74), hansker (76)           | Amulett fra Glokallen (79)                    |
| **Sørtåka**    | 78-85 | Stjernevåpen (79), støvler (81), belte (83)              | Kappe fra Spinnerborgen (85)                  |
| **Østtåka**    | 84-90 | Stjernehjelm (85), stjerneskjold (87), ring (89)         | Skuldre fra det store til slutt (90)          |
| **Nordtåka**   | 89-95 | Stjernerustning (90), bukser (92), hansker (94)          | Ring fra det store til slutt (95)             |
| **Vesttåka**   | 94-99 | Mesterverket: et våpen du velger selv (96)               | Amulett fra det som bor i Tåka (99)           |

Nye økser og hakker kommer i Byen, på Passet, på Askeveien og i Sørtåka.

- **Hullet mellom kobber og jern er borte.** I dag får eleven ikke bedre våpen eller rustning på rundt 20 timer. Nå gir Storskogen og Kysten 16 ting, uten metall.
- **Rotdypet og Havna gir ulike plasser.** De to halvdelene av klassen får noe å bytte med hverandre.
- **Ingen base fyller alt.** Hver plass får noe nytt igjen etter høyst 29 nivåer, og forsterking fyller mellomrommet.
- **Det som fås fra sjefer og festninger, kan ikke lages eller selges.** Der ser andre hva du har klart.

## Forsterking

Alt på de 13 plassene for kropp og våpen kan forsterkes tre ganger: Kobberhjelm, +1, +2 og +3. **Hver forsterking teller som to nivåer til.** En kobberhjelm på nivå 7 med +3 er like god som en på nivå 13, men du kan fortsatt bruke den fra nivå 7.

| Trinn | Metall eller stoff              | Deler fra monstre      | Hvor                                           |
| ----- | ------------------------------- | ---------------------- | ---------------------------------------------- |
| +1    | En firedel av det tingen kostet | 5                      | Alle steder med smie, også hjemme              |
| +2    | Halvparten                      | 10                     | Alle steder med smie, også hjemme              |
| +3    | Tre firedeler                   | 15 og ett høvdingmerke | Bare storverkstedet i landet tingen kommer fra |

Det lykkes alltid, og ingenting blir ødelagt. Delene er de fem fra craftingplanen: ulvetann (våpen), tussespenne (hjelm og skjold), giftkjertel (hansker og belte), trollskjell (resten) og høvdingmerke.

Med 63 ting og tre trinn på hver er det 252 små steg oppover. Det er i snitt ett for hver time og et kvarter av de 308 timene.

## Malmen

Malmen får bruk hele veien, uten at hakking blir en jobb. Tallene er malm, og i de nye gruvene gir hver stein én.

| Metall         | Alt utstyr i dag | Alt utstyr i planen | Med alt på +3 |
| -------------- | ---------------- | ------------------- | ------------- |
| Kobber         | 42               | 42                  | 105           |
| Jern           | 120              | 222                 | 555           |
| Varmestein     | 40               | 240                 | 600           |
| Stjernemalm    | 31               | 456                 | 1140          |
| **Til sammen** | **233**          | **960**             | **2400**      |

At alt utstyr krever 130 steiner, stemmer med det som ligger ute i dag, der de fleste steiner gir to malm.

- Hele stigen blir **4 til 10 timer hakking** av 308. Farten er et anslag, og må måles når de nye gruvene er ferdige.
- Kobber er med vilje likt, så den nye eleven fortsatt får fullt kobber på en skoletime.
- **Kobber og silke trengs også på toppen.** Alt av jern, glo og stjerne får nagler av kobber og fôr av skinn eller silke. Da har den nye eleven noe de beste vil kjøpe. Dette kommer i tillegg til tallene over.
- **Gammelt utstyr kan smeltes om.** Du får igjen halvparten av metallet.

### Ny malm etter Grave 40

En som lager alt, men aldri forsterker, er rundt Grave 52 etter Ildlandet og 61 til slutt. De nye malmene ligger derfor der:

| Grave | Malm               | Hvor      | Brukes til                           |
| ----- | ------------------ | --------- | ------------------------------------ |
| 40    | Edelstein (finnes) | Krateret  | Steiner til ringer                   |
| 52    | Tåkesølv           | Østtåka   | Utstyret der, sammen med stjernemalm |
| 56    | Nattmalm           | Nordtåka  | Det samme                            |
| 60    | Morgenmalm         | Vesttåka  | Mesterverket                         |
| 75    | Stor edelstein     | Hele Tåka | Det siste steget på ringene          |

Til Grave 99 fortsetter de nye evnene fra gruvearbeidet, som Levende berg på 80 og Kongeåre på 90.

## Edelsteiner

En ring har plass til én stein, og fargen sier hva den gir. Dette er det eneste stedet eleven velger mellom ulike styrker.

- **Rød:** skade
- **Grønn:** liv
- **Blå:** vern

Steinen gir 1 til 3 %, og mer jo bedre ringen er. Du kan bytte stein, men den gamle blir knust. Da trengs det alltid flere. Små steiner ligger også av og til i vanlig stein, så du kan ha en klar til den første ringen.

## Handel og benker

- **Utstyr kan selges til du tar det på.** Da blir det ditt. Ellers går det samme sverdet fra elev til elev, og ingen trenger å smi et nytt.
- **Det du har brukt, kan smeltes om,** så det aldri er bortkastet.
- **Skinn og silke sys på en vanlig benk** på alle baser. Metall trenger ovn og smie, som i dag finnes i Byen, på Skogkanten, i Havna, på Passet, på Askeveien og i Sørtåka.
- **Det landet er kjent for, gjøres ferdig i storverkstedet der:** vevstua på Skogkanten, trankokeriet i Havna, jernverket på Passet, glosmia på Askeveien og stjernesmia i Sørtåka.
- **Alt kan skaffes alene.** Handel går bare fortere.

Selve Handelshallen får sin egen plan.

## Slik skjønner eleven det

Ingen opplæringstekst. Spillet viser det slik:

1. **Alle plassene vises fra start.** En tom plass står som en skygge, så du ser hva du kan få. Trykker du på den, står det hva som trengs.
2. **Det synes på kroppen.** Skuldre, støvler, hansker, belte og kappe tegnes på figuren, så du ser på andre hva du kan få.
3. **Bedre ting har en grønn pil,** og tallet viser forskjellen: «Vern 9 → 15 (+6)». Slik er det alt i dag.
4. **Er nivået for høyt,** er tingen grå med et rødt tall på.
5. **Forsterket utstyr skinner litt mer** for hvert trinn.
6. **En tom plass viser skyggen av det neste du kan få.** Trykk på den, og pila viser vei. Skyggen finnes i dag.

## Rekkefølgen

Hvert steg kan legges ut alene.

1. **Nye plasser.** Ny lagring, 16 plasser på figuren, og kobberet delt opp. De som spiller fra før, får settet sitt delt i flere ting, og ingen får lavere tall enn i dag. Bygd: brynje, bukser og skuldre finnes i alle fem trinn, og koster og verner til sammen det samme som klærne gjorde. Skinnbelte, skinnstøvler, silkehansker og silkekappe er den første tingen på hver sin nye plass. Amulett og ringer ligger klare i lagringen, og dukker opp når det finnes noe til dem (steg 4).
2. **Dalen og Storskogen.** De 19 første tingene, og nivåkrav.
3. **Forsterking,** med monsterdeler og omsmelting. Etter at gruvene er ute.
4. **Ringer, amuletter og edelsteiner,** sammen med Kysten.
5. **Resten av landene,** sammen med hver base som bygges ferdig.

Steg 1 og 2 passer inn i steg 3 og 4 i verdensplanen.

## For den som bygger

- **Lagringen må lages om.** I dag er utstyret ett tall fra 0 til 5 per plass, og det gamle forsvinner når du får noe bedre. Nå må hver ting ha sitt eget nummer, og eleven må kunne eie flere. De bør ligge i en egen garderobe, ikke i sekken på 24 plasser.
- **Tjeneren sjekker ikke utstyr i dag.** En elev som kan programmere, kan gi seg selv alt. Med nivåkrav kan tjeneren sjekke at tingen finnes, og at nivået er høyt nok. Hvem som har laget den, må være på plass før handel.
- **Tjeneren må ut før nettsiden,** fordi den avviser sekker med ting den ikke kjenner, og stabler som er større enn den kjenner.
- **Gratisnivået:** Planen trenger ingen nye faste beskjeder. Utstyret sendes bare når noen kommer til syne eller bytter noe, slik som nå. Lagringen blir litt større, og det må måles.
- **Mye av tegningen finnes.** Rustningene av metall har alt egne skuldre, armskinner og leggskinner. Belter, kapper og alt fra Skogen og Kysten må tegnes. En klasse full av nytt utstyr må prøves med `?fart` på en Chromebook.
- **Papirdukken** må få plass til 16 ruter på 1366×768 og alle Fold-størrelser.
- **Kamp mellom elever** teller bare utstyr, ikke nivå. Ringer, amulett og forsterking bør ikke telle der.
- **Skinnkappa** på klesplassen må få nytt navn, siden kappe blir en egen plass.
- **To hender:** Spyd, slegge og bue har ikke skjold, og mangler da 20 % av vernet. Det må våpnene få igjen i rekkevidde eller fart.
- **Regn på nytt** med troll, sjefer og nivå 1 til 10 i `balanse.test.ts` før tallene låses.

## Bestemt av eieren

1. De 16 plassene er slik de står i tabellen øverst.
2. Utstyr blir ditt når du tar det på. Etterpå kan det smeltes om, men ikke selges.
3. Hele stigen skal ta rundt 4 til 10 timer hakking. Trengs det mer, øker vi prisen på forsterking.

## Sydd og smidd (bestemt 1.1.2027)

Brynje, hjelm, skuldre og bukse finnes i to slag på de samme fire nivåene, som dragonhide ved siden av plate i OSRS.

- Sydd (Nagleskinn, Skogsskinn, Gloskinn, Stjerneskinn) gir 80 % av vernet til den smidde delen, full skade med bue, og hver del gjør klatringen 5 % billigere i pust.
- Smidd (trinn 2-5) gir mest vern, men buen gjør mindre skade: brynje 10 %, bukse 7 %, hjelm 4 % og skuldre 3 %.
- Skinnet på trinn 1 er bunnen av begge. Tallene står samlet i `SYDD` i `regler/ting.ts`.

