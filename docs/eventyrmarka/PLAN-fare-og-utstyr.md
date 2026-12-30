# Eventyrmarka: nivåer, leirer og festninger

Status: plan, 30. desember 2026. Ikke bygd ennå. Koden ligger i `src/features/taakelandet/`.

**Hele ideen:** Alle fiender har nivå. Du dreper dem og får kamp-XP. Hvert nivå gjør deg ørlite sterkere, og da kan du gå litt lenger ut. Å fullføre spillet skal ta minst 300 timer.

## 1. Nivå og kamp-XP

- Alle fiender har nivå 1 til 99, og det står over hodet: «Ulv 4», med livsstripe under.
- Kampnivået ditt er ferdigheten Slåss, som finnes fra før. Den går også til 99, og nivået vises fast på skjermen.
- En fiende gir **10 XP ganger nivået sitt**. En ulv på nivå 4 gir 40. Troll gir tre ganger så mye, og ledere fem ganger.
- Det er hele regelen. Svake fiender lønner seg dårlig av seg selv, så du går videre når du er klar.

**Hvert kampnivå gir alltid det samme:** +1 % skade, +2 liv og +1 vern.

| | Nivå 1 | Nivå 25 | Nivå 50 | Nivå 99 |
|---|---|---|---|---|
| Skade | +0 % | +24 % | +49 % | +98 % |
| Liv | 60 | 108 | 158 | 256 |
| Vern | 0 | 24 | 49 | 98 |

Vern er poeng: et slag blir `skade × 100 / (100 + vern)`. Utstyret i dag regnes om til 25, 49, 89, 127 og 186 vern for et helt sett. Da tåler det nøyaktig like mye som før.

## 2. 300 timer

Å komme fra nivå L til det neste krever omtrent `4 + 0,95 × L^1,5` fiender på ditt eget nivå. Med 120 slåtte i timen blir det:

| Kampnivå | Timer med kamp | Slåtte for neste nivå |
|---|---|---|
| 5 | 0,3 | 15 |
| 10 | 1 | 34 |
| 20 | 6 | 89 |
| 30 | 16 | 160 |
| 50 | 56 | 340 |
| 70 | 130 | 560 |
| 90 | 243 | 815 |
| 99 | 308 | - |

- De første nivåene kommer på minutter. Det siste tar under åtte timer. Med kurven spillet har i dag, ville de siste ni nivåene tatt nesten halve tida.
- **Fullført** er å slå de tre kjempene og alle fem festningene. Den siste er på nivå 99, og du bør være rundt 95. Det er omtrent 280 timer med kamp. Malm, smiing, reiser og festninger kommer i tillegg.
- **120 i timen er et anslag, ikke målt.** Slår elevene 200 i timen, er de på nivå 99 etter 185 timer. Derfor måler vi farten når del 1 er ute, og justerer det ene tallet 0,95.
- Den som spiller tre timer i uka, bruker rundt to skoleår. Derfor må hver leir og hvert land være gøy for seg selv.

## 3. Fiendene

**Hvert land har sine nivåer.** Tallet står på kartet, og det er lavest nær byen og veien.

| Land | Nivå | Festning |
|---|---|---|
| Dalen | 1-15 | Ingen. Her er Haugkallen målet |
| Storskogen | 10-30 | Nivå 30 |
| Kysten | 20-40 | Nivå 45 |
| Fjellet | 35-60 | Nivå 60 |
| Ildlandet | 55-80 | Nivå 80 |
| Tåkelandet | 70-99 | Nivå 99 |

**Størrelsen** følger faren. Du er 1,8 m høy.

| | I dag | Ny | Leder |
|---|---|---|---|
| Ulv | 2,6 m | 1,35 m | 2,2 m |
| Tusse | 2,5 m | 1,45 m | 2,3 m |
| Edderkopp | 2,5 m | 1,3 m | 2,8 m |
| Troll | 6,1 m | 6,1 m | 8 m |

**Flere og farligere:**

- Et reir i Dalen har 3-5 fiender, ikke 1-2. Lenger ute er det 4-7.
- Flokker går mellom reirene, så det ikke er tomt der.
- Ulver løper 7,2 m/s. Du løper 6,3. I dag løper du fra alt.
- Tusser løper 5,4 m/s, ikke 4,1, og slår hardere. Med de gamle tallene var de helt ufarlige.
- En liten fiende som nettopp fikk et slag, kaster seg fram fra litt lengre hold. Ellers kunne du dytte den bakover på is til den var slått ned.
- For hvert nivå får fienden 7 % av grunnlivet sitt i tillegg og 12 % av grunnskaden.

**Er det passe vanskelig?** Prøve-eleven fra `balanse.test.ts` har kjempet med disse tallene, uten krukker. Den har utstyret som passer til nivået. Tallene er seire / liv igjen i snitt:

| Ditt nivå | 4 ulver på ditt nivå | 4 ulver, 10 nivåer over | 4 ulver, ett metall dårligere | 8 ulver på ditt nivå |
|---|---|---|---|---|
| 1 (uten utstyr) | 100 % / 50 % | 5 % / 1 % | - | 42 % / 9 % |
| 10 | 100 % / 64 % | 72 % / 23 % | 38 % / 11 % (uten utstyr) | 77 % / 20 % |
| 30 | 100 % / 65 % | 100 % / 55 % | 100 % / 59 % | 83 % / 31 % |
| 60 | 100 % / 68 % | 100 % / 53 % | 97 % / 56 % | 78 % / 27 % |
| 99 | 100 % / 69 % | 100 % / 60 % | 100 % / 65 % | 92 % / 29 % |

Målt 60 ganger per rute etter at del 1 var bygget. Tusser gir nesten de samme tallene, og edderkopper er litt verre. En vanlig flokk koster en tredel av livet hele veien. Åtte på en gang tar det meste, og går galt omtrent hver femte gang. Høyt oppe betyr ti nivåer mindre, for da er ti nivåer en mindre del av styrken din.

## 4. Tall du ser

**Skade, Vern og Liv** står på alt utstyr og på figuren din. Bytter du noe, ser du forskjellen: «Skade 9 → 12 (+3)». Går du opp et nivå, står det hva du fikk: «Nivå 12: +1 % skade, +2 liv, +1 vern».

Utstyret er ellers som i dag. Flere ting, forsterking og navngitte våpen kommer senere.

## 5. Leirer

10-14 fiender med gjerde, bål, vakter og en høvding som er fem nivåer over de andre.

- Vakten blåser i horn hvis den ser deg. Da kommer alle. Tar du vakten først, kan du ta resten i små grupper.
- Tussene kaster stein eller bærer skjold. Skjoldet må tas bakfra eller med det tunge slaget.
- Høvdingen har nøkkelen til kista. I den ligger det mynter og metall fra landet du er i.
- Leiren kommer tilbake etter 20 minutter.
- Det er fire i Dalen (nivå 10 til 14) og flere lenger ute, 35 i alt. De små reirene finnes fortsatt.

Slik ble den bygd (`regler/storleirer.ts`): palisaden er tett for både blikk og slag, men steiner går over. Den har
fire åpninger. Første gang du ser leiren, kommer den på kartet ditt. Er høvdingen slått, regnes leiren som tom selv om
du går fra resten.

En vanlig elev på samme nivå som leiren, regnet ut med 40 kamper av hver:

| Kamp | Nivå 10 | Nivå 30 | Nivå 60 |
|---|---|---|---|
| Hele leiren på en gang | vinner 28 % | 33 % | 10 % |
| En gruppe på fire | vinner alltid, 55 % liv igjen | 55 % igjen | 48 % igjen |
| Høvdingen og to til | vinner 68 % | 90 % | 80 % |

## 6. Festninger

Fem stykker, én i hvert land utenom Dalen. 25-35 fiender i tre ringer: port, gård og hall.

- Du tar én ring om gangen, og ringen du har tatt, forblir tom til du er ferdig eller har gått.
- Hver festning har en sjef med eget navn og to slag bare han har.
- Den er laget for to til fire. Alene går det når du er rundt ti nivåer over.
- Alle som er med, får full XP. Det går altså fortere sammen, og det er meningen.
- Den fylles igjen neste dag.

Den første er **Barkeborgen** i Storskogen, nivå 25 (`regler/festninger.ts`, veggene i `regler/murer.ts`). De fire andre
blir nye linjer i `FESTNINGER`, pluss en sjef med to nye slag i `SJEFER`. Slik virker den:

- Du må gå et stykke rundt mellom hver port, og hornet varsler bare den ringen vakten står i.
- En tatt ring er tom så lenge noen er der, og i ti minutter etterpå. Så du kan falle og komme tilbake.
- **Barkekallen** får røtter til å skyte opp i fem ringer, og ruller en stokk rett fram. Under halvt liv kommer slagene tettere.
- Han får 35 % mer liv for hver elev utover den første.
- Hver elev får kista én gang om dagen (ny dag ved midnatt i Norge): rundt 420 mynter, jern og kobber. Første gang ligger Barkekrona i den.
- Kista til en høvding i Storskogen har et kart som viser hvor borgen er.

Regnet ut med 16 kamper av hver, der eleven ser seks av ti slag komme:

| Barkekallen | Vinner | Liv igjen |
|---|---|---|
| Én elev, nivå 25 | 31 % | 7 % |
| To elever, nivå 25 | 94 % | 33 % |
| Fire elever, nivå 25 | 100 % | 42 % |
| Én elev, nivå 35 | 100 % | 54 % |

Tar du alle i hallen på en gang, er det mye verre: tre elever på nivå 25 vinner 31 %, fire vinner 69 %.

## 7. Rekkefølgen

| Del | Innhold |
|---|---|
| **1. Nivåer** | Nivå, livsstripe, kamp-XP, ny kurve, ny størrelse, raskere ulver, større flokker, nivå på landene, regning med Skade, Vern og Liv |
| **2. Leirer** | Vakter, horn, stein, skjold, høvding med nøkkel |
| **3. Festninger** | Først den i Storskogen. Virker den, kommer de fire andre |
| **Senere** | Mer utstyr |

**Del 1 og 2 er lagt ut** (30. desember 2026). Av del 3 er Barkeborgen bygget. Farten (120 slåtte i timen) er ikke målt i spillet ennå.

## 8. Teknisk

- **Kurven gjelder bare Slåss.** `xpFor` og `nivaFor` i `ting.ts` er felles for alle ferdigheter og må skilles. De som spiller fra før, beholder nivået sitt.
- **XP fra prøver og gårder** må regnes om til den nye kurven, ellers blir de for mye tidlig og ingenting senere.
- **Tjeneren stopper XP over 20 i sekundet** (`tjener.ts`). Én fiende på nivå 99 gir 990, så taket må opp for Slåss.
- **Tjeneren slipper ikke gjennom `styrke` over 8** når den tar over monstre. Nivå 99 trenger mer, og liv og skade må kunne vokse ulikt.
- **Nivået kan regnes ut av `styrke`,** som alt sendes. Da trengs ingen ny beskjed. Steinkaster og skjoldtusse blir en `tusse` med et merke, siden en gammel nettside ikke kjenner nye arter.
- **Rekkevidden må krympe med kroppen,** ellers slår små ulver fra for langt unna.
- **Tegningen har plass til 48 kropper av hver art og 30 edderkopper.** Festningene trenger mer, og må prøves med `?fart` på en Chromebook.
- **PvP i Tåkelandet:** nivå 99 mot nivå 1 blir svært ujevnt når nivå gir skade, liv og vern. Nivået teller derfor ikke når elever slåss mot hverandre, bare utstyret.
- **Gratisnivået** må måles på nytt, siden mer kamp gir flere beskjeder til tjeneren.
- Tabellen i del 3 blir prøver i `balanse.test.ts`, så senere endringer ikke ødelegger balansen.
