# Eventyrmarka: Mørkvard, den nye byen

Status: 31. desember 2026. Byen står i landet med bank, marked og verksteder, uten oppdrag og underby. Koden ligger i `src/features/taakelandet/`.

**Les [`VERDENSPLAN.md`](VERDENSPLAN.md) først.** Den bestemmer hvilken rolle Mørkvard har, og når den bygges: etter Storskogen og Kysten.

**Hele ideen:** Vi bygger en ny by nesten ni ganger så stor som dagens, ved elvesvingen to minutters gange unna. Den heter Mørkvard. Du kan gå inn i husene, og under gatene ligger en egen verden. Den gamle byen blir stående som den lille landsbyen der nye elever begynner. Ingen mister noe.

![Skisse av Mørkvard på det ekte terrenget](byen-kart.png)

_1 Varden. 2 Markedshallen ved det åpne torget. 3 De tre klokkene. 4 De fire flammene. 5 Arenaen. 6 Nattmarkedet. 7 Smuglerkaia. 8 Dammen. Husene er en skisse. Bakken, veien, elva og steinene med klokker og flammer finnes der i dag._

## 1. Hvorfor ikke bare utvide byen vi har?

|                      | Utvide der den er                                                                                        | Ny by ved elvesvingen                        |
| -------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Plass                | Over tjue ting ligger tett rundt muren, blant dem Haugen, Snorkehaugen, Krimskramshula og Huldreberget   | Tre små funn, et tjern og fem monsterreir    |
| Oppdrag              | Fire ferdige oppdrag måtte flyttes og prøves på nytt                                                     | Ingen røres                                  |
| Tomtene til elevene  | Elevene kan bygge fra 70 meter utenfor muren. De som bor der, havner midt i byen                         | Kan ligge noen der også, men trolig færre    |
| Den første timen     | Må lages om                                                                                              | Er som før                                   |
| Mens vi bygger       | Elevene går rundt på en byggeplass                                                                       | De merker ingenting før porten åpner         |

Stedet er midt mellom byen og Elva, rundt (-690, 330). Veien går tvers gjennom i dag og blir hovedgata. Elva gir havn. Bakken er slak, med rundt ti meter forskjell på høyeste og laveste punkt.

## 2. Navnet

**Mørkvard.** Valgt av Eirik 31.12.2026. Byen er mørk, slitt og storslått. Det er alltid kveld der.

**Historien** (godkjent av Eirik 31.12.2026):

- Kongen av Mørkvard ville leve evig. Vampyrene lovet kongen det, og kongen slapp dem inn i byen. Siden har det aldri blitt dag der.
- For seksti år siden tok **lyktevaktene** byen tilbake, sammen med smeder og bønder fra Dalen. Merket deres er ei hvit flamme på grønn duk. Det er de samme vaktene som holder tåka tilbake i Tåka.
- Kongen ble aldri funnet. Kista var tom, og sporene gikk ut i tåka. Det var samme natt som Tiril forsvant.
- Ingen i spillet forteller dette ennå. Du ser det på krona som henger over torget, på statuen, kistene og ruinene. Et oppdrag kan binde historiene sammen senere.

Dagens by heter **Klokkeheim** (valgt 31.12.2026), etter klokketårnet. I resten av planen er «den gamle byen» Klokkeheim.

## 3. Seks bydeler

Hver bydel viser sin egen tid i byens historie (Eirik 31.12.2026: «Distriktene kan være litt ulike for å markere ulike Era»). Lyktevaktene har den peneste delen.

| Bydel           | Tid                              | Slik ser den ut                                                      | Det du finner                                                  |
| --------------- | -------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Krokene**     | Eldst, fra før kongen            | Lave, mørke tømmerhus med mose på taket og smale gater               | Nattmarked, spåkone, pantelåner, dører som ikke står på kartet |
| **Kongstorget** | Kongens storhetstid              | Høye steinhus med spir, katedral, galleri og kongens krone           | Markedshall, bank og vertshus                                  |
| **Gravhagen**   | Vampyrenes tid                   | Nesten svart stein, vinrødt glass, steinfigurer og skjeve graver     | Stall, arena, dam, gravlund med en luke                        |
| **Svartkaia**   | Bygd opp igjen etter kampen      | Gammel mur nederst, tjærede bord over, heisebommer og båter          | Fiskemarked, lager, båt til Havna, smuglerkai                  |
| **Sølvsmiene**  | Bygd opp igjen etter kampen      | Gammel mur nederst, nye bord over, store piper som gløder            | Smie, ovn, arbeidsbenk, garver, glassblåser                    |
| **Kongshøyden** | Lyktevaktenes tid, den peneste   | Lys, hel stein, grønne tak, lys i vinduene og faner på alle husene   | Varden, bibliotek, kartrom, vaktene                            |

Det som binder byen sammen, er kveldslyset, lyset fra ild og stearin, og muren. Husene lages i `scene/lyktehus.ts`, og tidene står i `TIDER` der. Hver bydel har også sitt eget gatedekke (`scene/gatedekke.ts`), sine egne lyktestolper og sine egne ting langs veggene og i bakgårdene (`scene/bydelspynt.ts`).

**Fart:** langt borte tegnes bare tak og vinduer (`lyktefjern`), pynten bare innen 48 meter, og torget bare når du kan se det. Husene får detaljene sine først når du er like ved, småting tegnes bare innen 72 meter, og byen bygges i små biter mens du går mot den. Målt på Enkel 31.12.2026: høyst 245 000 trekanter i byen, mot 330 000 i Klokkeheim. Langt unna koster byen ingenting.

- Kongstorget blir nesten 80 meter bredt, mot under 40 mellom lyktene i dag. På hovedgata er det rundt 14 meter mellom husene.
- Trangt er det bare i Krokene, og der er det med vilje.
- Høyden bygges opp til rundt ti meter over torget. Da får byen trapper, terrasser og tak å klatre på.

## 4. God plass rundt alt du bruker

Eieren om dagens by: «Største problemet jeg hadde med den gamle byen var at torget var så cramped. Veldig mange funksjoner er inni små telt, ingen god plass å manuvrere på.»

**Slik er det i dag:** Gryta, skyssen, veiviseren og fem boder står i en ring 9 til 16 meter fra midten, sammen med treet og fontenen. Markedet og klesboden er telt på 3,7 meter, der duken henger så lavt at kameraet får dårlig plass. Smia, ovnen og snekkeren deler ett skur.

**Reglene for begge byene:**

- **Ingen funksjon i et telt.** Alt du bruker, har sitt eget hus eller sin egen åpne plass. Boder er bare pynt, og står langs kanten.
- **Åtte meter fritt foran alt du bruker**, så du kan løpe bort, snu og se hva det er.
- **Tolv meter mellom to ting du bruker.** Da får du aldri opp feil knapp.
- **Midten av torget er tom.** Der er det plass til en hel klasse og til ridedyr.
- **Høyt under taket:** minst fire meter, dører på to og en halv meter, og ingen rom mindre enn åtte ganger ni meter der du skal bruke noe.
- **En test passer på det.** Den går gjennom hvert brukssted og blir rød hvis noe står for tett.

**Torget i den gamle byen bygges om først.** Alle nye elever begynner der. Muren, portene og husene langs muren blir stående.

| I dag                                       | Etterpå                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------ |
| Under 40 meter åpent, fullt av ting         | Rundt 60 meter, med bare treet i midten                                        |
| 18 bolighus i den indre ringen              | Borte. Bank, vertshus, kartrom, tomtekontor og stall rykker ut dit             |
| Marked og klesbod i telt                    | Et markedshus med åpen front, og en egen klesbutikk                            |
| Smie, ovn og arbeidsbenk i ett skur         | Tre verksteder ved siden av hverandre, hvert med egen gårdsplass               |
| Gryta midt på torget                        | Uteplassen til vertshuset                                                      |
| Skyss og fontene i veien                    | Skyssen ved porten og fontenen ved kanten                                      |

De samme folkene gjør de samme tingene, så målene og prøvene virker som før. Tyven i byen har to spor med fast plass, og de må flyttes med Oda og Signe.

## 5. Hus du kan gå inn i

Byen får rundt 150 hus. Omtrent 45 av dem er åpne.

**Regelen elevene lærer uten at noen sier den: Lyser lykta over døra, kan du gå inn.** Er den slukket, er det låst. Noen låste dører åpner seg i et oppdrag eller om natta.

- **Vanlige hus:** Du går rett inn, uten lasting. Det virker alt i husene elevene bygger selv, og kameraet vet når du er inne. Møblene tegnes bare når du er nær.
- **Store saler, kjellere og ganger:** Egne rom, slik hulene er i dag.
- **Alltid noe å gjøre inne:** I hvert åpne hus er det minst én ting å finne, bruke, lese eller snakke med.
- **Mange hus, lite arbeid:** Vi lager rundt seks planløsninger og bytter møbler, farger og folk. De ti viktigste husene tegnes for hånd.

Eksempler: vertshuset med rom på loftet, biblioteket med en bokhylle som er en dør, lageret der kassene er en labyrint, og huset med to etasjer utenfra og tre inni.

## 6. Underbyen

Alt henger sammen, og hver etasje er farligere. Da er det alltid en grunn til å gå ned igjen.

| Etasje            | Fiendenivå | Hva det er                                                | Veier ned                                  |
| ----------------- | ---------- | --------------------------------------------------------- | ------------------------------------------ |
| **Kjellerne**     | 5-15       | Vinkjellere, tusseganger og avløp under husene            | Vertshuset, brønnen, risten ved Svartkaia   |
| **Den gamle byen**| 15-40      | En hel gate som ble bygd over, med hus du kan gå inn i    | Luka på gravlunden, smuglerkaia            |
| **Mørket**        | 40-99      | Her virker ikke vanlige lykter. Du må lage din egen       | Porten under Varden                     |

Etasjene åpner snarveier opp til bydelene, så byen blir mindre å gå i jo bedre du kjenner den. I Kjellerne får hver bydel sin egen lille hule med plan, etter mønster av Krimskramshula.

## 7. Oppdrag

Alle krever at du lager noe som brukes i oppdraget.

1. **Varden** er tråden gjennom hele byen. Tåka ligger over bydelene. For hver del av lykta du reparerer, letter den over en ny.
2. **Skyggen som stakk av.** Den nye lykta er så sterk at skyggen din river seg løs og løper over takene. Du lager en lyktefelle for å fange den.
3. **Sverdet som ville ha mer.** Pantelåneren i Krokene selger et sverd som snakker, og som alltid er sultent.
4. **Slukt!** Noe under Svartkaia spiser båter. Det spiser deg også.
5. **Huset med én etasje for mye.** Hvem bor i den tredje?

Nummer 2, 3 og 4 er ideene som ble igjen da du valgte Brutrollet.

**Små ting som alltid er der:** takløp på tid, fiskekonkurranse, kamper i arenaen, bud med pakker som ikke må knuses, mat på bestilling fra vertshuset, bortkomne katter, nattmarked med sjeldne varer, og skjulte lykter å tenne i hver bydel.

## 8. Slik flytter vi over

**Ingen flytter den dagen byen åpner.** Dagens fjorten blir i den gamle byen. De første timene og tyven i byen er bygd rundt dem. Mørkvard får sine egne folk.

| Hva                        | Hva skjer                                                                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Penger, sekk, nivå, skatter| Ingenting. Banken og prisene er de samme i begge byene                                                          |
| Ferdige oppdrag og funn    | Ingenting. Klokkene og flammene blir stående, og er nå inne i byen                                              |
| Nye elever                 | Begynner som før. «Følg lyset til Mørkvard» kommer som mål etter Haugkallen, men alle kan gå dit når de vil   |
| Elever som er lenger       | Får det nye målet med en gang                                                                                   |
| Tomter der byen kommer     | Flyttes av tjeneren til nærmeste ledige sted, med hus, møbler og kasse. Eleven får beskjed og en gave            |
| Den som logget ut der      | Våkner ved porten                                                                                               |
| Å falle i kamp             | Du våkner på vertshuset i den nærmeste byen                                                                     |
| Reise mellom byene         | Gratis vogn                                                                                                     |

**Etterpå flytter vi bare det som gjelder hele landet:** prøvene på tvers av landene og handel med sjeldne varer. Vanlige oppdrag og resten av prøvene hører til basene ute i landet. Handelshallen, der elevene handler med hverandre, flytter hit fra Byen. Se `VERDENSPLAN.md`, del 6 til 9.

**Risiko:** To byer kan spre elevene når få er inne. Derfor er banken og prisene felles, og vogna er gratis.

## 9. Rekkefølgen

Hvert steg kan legges ut alene.

1. **Fred tomta.** Ingen nye tomter der byen skal ligge. Tjeneren teller hvor mange som bor der i dag. Bør gjøres først, for hver uke kan flere flytte inn.
2. **Bygg om torget i den gamle byen.** *(Torget er bygd. Vertshuset kan du ikke gå inn i ennå.)* Stort og åpent, uten telt, etter reglene i del 4. Vertshuset blir det første huset du kan gå inn i. Her finner vi ut om plass, kamera, dør og fart er bra nok på ekte maskiner, før vi bygger en hel by på samme måte.
3. **Rydd i koden.** I dag regner 46 filer med at det bare finnes én by, og at den er rund og ligger midt på kartet. Spillet skal se helt likt ut etterpå.
4. **Byen i grått.** Gater, høyder, murer og enkle hus, bare synlig med `?by=ny` når du spiller alene. Du går rundt og sier hva som er for stort, trangt eller kjedelig. Farten måles.
   **Bygd 31.12.2026** (`regler/nyby.ts` og `scene/nyby.ts`): `?by=ny` viser den, `&natt` begynner om kvelden, og `&hus=ekte` bytter til husene fra Byen, som er like tunge som ferdige hus. Ingenting lagres, og tjeneren er ikke med. 184 hus, 52 åpne.
   Målt i sky-økt på Vanlig, verste retning: 279 000 trekanter på Torget med ekte hus, mot 391 000 på torget i Byen, og omtrent like mange tegnekall. Mørkvard mangler folk og boder, som kommer oppå. En ekte Chromebook er ikke prøvd ennå.
   **Mørk og storslått 31.12.2026:** byen er bygd om til Mørkvard, med ny port, hovedgate, torg og egne hus i hver bydel. Det gamle, fargerike utseendet er borte.
   **I landet for alle 31.12.2026** (etter ja fra Eirik): byen står der uten `?by=ny`. Den bygges litt av gangen når du nærmer deg, og langveisfra tegnes bare tårnet. Står du eller sekken din i et hus fra en gammel lagring, flyttes dere ut i gata, og gamle tomter der byen står, flyttes. Portene er åpne, og det finnes ingen dører du kan bli stengt inne bak.
   **Tjenester 31.12.2026** (`scene/nybytjenester.ts`): bank og gryte på Kongstorget, to markedshaller, og smie, ovn og arbeidsbenk i Sølvsmiene, med folk og skilt. Det gamle vertshuset, kartrommet, tomtekontoret og skyssen har bare Klokkeheim.
5. **Åpningen.** Kongstorget, Svartkaia og Varden er ferdige, med Kjellerne og Skyggen som stakk av. Tåka letter for alle samtidig. De fire andre bydelene ligger fortsatt i tåke.
6. **En bydel om gangen.** Hver kommer med egne hus, et oppdrag og mer av Underbyen: Krokene, Sølvsmiene, Gravhagen, Kongshøyden.
7. **Flytt det som hører til senere i spillet.**

## 10. For den som bygger

- **Byene:** Ny `regler/byer.ts` med `BYER`, `iBy(x, z)`, `tilBykant(x, z)` og `naermesteBy(x, z)`. Den nye byen er en mangekant med tre åpninger: to porter og kaia. `BYRADIUS` brukes i 46 filer, og flere regner avstand fra (0, 0) uten den: `scene/byliv.ts`, `scene/vakter.ts`, `scene/morket.ts`, `musikk.ts`, `lydbilde.ts`.
- **Ikke legg byen i `STED` ved åpningen.** Verden på tjeneren er lagret som lister med én plass per sted, og `Tjener` leser dem uten å fylle på. En ny plass gir `NaN` i prisene. Skal den inn senere, må lagringen fornyes først, og den må ligge sist.
- **Ikke endre `VEI`.** Svingene regnes ut fra numrene på stedene. Deler vi veien i to, flytter den seg, og trær og tomter med den.
- **Terrenget bytter for alle på én gang.** Tjeneren bruker de samme høydene for monstre og tomter. Derfor virker `?by=ny` bare alene. En endring i `regler/` på `main` legger ut tjeneren av seg selv, så byen må ikke slås på der før dere sier ja.
- **Funnene:** De tre klokkene (`-4,1`) og De fire flammene (`-4,2`) skal beholde id og plass. Røyksignalet (`-5,2`) ligger like ved vestporten. En test må sjekke at alle andre funn, reir, huler og leirer er uendret.
- **Tomtene:** `klosser` følger tomta, men `bygg` har plass i verden og må flyttes like langt. Høydene regnes ut på nytt. Flyttingen skjer én gang, og en gammel kopi i nettleseren må ikke overstyre den.
- **Fart:** Byen bygges som én `Klynge` per bydel, laget først når du nærmer deg. Bare den nærmeste får folk og møbler. Kravet er at ingen plass i Mørkvard er tyngre på Enkel enn torget er i dag. Mål dagens torg først, med `?fart` på en ekte Chromebook. `syn.mur` og `Klynge` deler i dag opp rundt (0, 0) og må få et midtpunkt.
- **Det gamle torget:** Alle stedene står i `TORGET` øverst i `scene/by.ts`, som vinkel og avstand fra midten. Markedshuset, de tre verkstedene og klesbutikken tegnes i `scene/torgdeler.ts`. `torget.test.ts` blir rød hvis noe står for trangt.
- **Veivisning:** `finnSti` stopper etter 4000 ruter og går gjennom hele lista for hvert steg. I en by på denne størrelsen trengs faste punkter i gatekryssene. `forbiMuren` må forstå en mur som ikke er rund.
- **Underbyen:** En `Plan` har én inngang i dag. Den må kunne ha flere, og huske hvor du kom fra.
- **Tjeneren:** Hus du går rett inn i, koster ingenting ekstra. I egne rom ser du bare dem du er sammen med.

## 11. Det vi ikke vet ennå

- Hvor mange elever som har tomt der byen skal ligge. Det finner vi ut i steg 1.
- Hvor tung byen blir på en Chromebook. Det finner vi ut i steg 4, før vi pynter noe.
- Om det føles bra å gå inn i hus på Fold. Det finner vi ut i steg 2.
