# Eventyrmarka: farligere verden og utstyr som betyr noe

Status: forslag, 30. desember 2026. Ingenting her er bygd ennå. Koden ligger i `src/features/taakelandet/`.

**Målet:** Eleven skal se en leir, lese at den er for sterk, og vite hva hen må skaffe for å klare den. Så skal hen komme tilbake og vinne.

## 1. Hvorfor det er for trygt i dag

Tallene er målt i koden. Kampene er kjørt med prøve-eleven fra `regler/balanse.test.ts`, som rekker å dukke unna omtrent seks av ti slag. Den bruker ikke krukker.

| Funn | Tall i dag |
|---|---|
| Du løper fra alt | Du løper 6,3 m/s. Ulven, som er raskest, løper 5,4 |
| Flokkene er bitte små | Et reir i Dalen har 1 eller 2 monstre. Snittet er 1,5. I Ildlandet er det 3 |
| Dyra er store, men svake | Du er 1,8 m høy. Ulven er 2,6 m høy og 5,2 m lang. Tussen er 2,5 m |
| De dør med en gang | Med kobbersverd tar en ulv i Dalen 1 sekund, og en tusse 0,8 |
| De gjør nesten ingen skade | To ulver tar 7 % av livet når du har skinn, og 3 % når du har kobber |
| Selv den største leiren i Dalen er grei | Åtte ulver: du vinner alltid, med 43 % liv igjen i skinn og 71 % i kobber |
| Du ser ikke hvem som er farlig | Bare kjempene har livsstripe. Ingen har nivå |
| Utstyret forteller lite | Rustning sier «Tåler litt mer», ikke et tall |
| Ingen grunn til å jage videre | Det er ett sverd per metall. Når du har det, er du ferdig med det |

Det siste er viktigst. Blir fiendene bare hardere, blir spillet tyngre, men ikke morsommere. Fare og belønning må komme sammen.

## 2. Nivå på alle

**Fiender** får nivå, livsstripe og navn over hodet: «Ulv 4». Fargen sier hvor farlig den er for akkurat deg:

| Farge | Fienden er | Det betyr |
|---|---|---|
| Grå | 8 nivåer under deg eller mer | Lett. Gir nesten ingen trening |
| Hvit | Omtrent som deg | En grei kamp |
| Oransje | 3 til 6 over | Bruk krukker, eller ta med en venn |
| Rød med hodeskalle | 7 over eller mer | Løp |

**Spilleren** får ett tall: **kampnivå**. Halvparten er trening i å slåss, og resten er det du har på deg:

> kampnivå = halve nivået i Slåss + 5 for hvert trinn på utstyret (snittet av våpen, klær, hjelm og skjold)

Da går tallet opp hver gang du lager noe nytt, og ikke bare når du har slått hundre ulver. Med vanlig trening blir det omtrent:

| Fullt sett | Kampnivå | Landet du er klar for | Nivå på fiendene |
|---|---|---|---|
| Skinn og tre | 7 | Dalen | 1-10 |
| Kobber | 14 | Storskogen, Kysten | 8-20 |
| Jern | 23 | Fjellet | 16-26 |
| Glo | 33 | Tåkelandet, Ildlandet | 24-45 |
| Stjerne | 43 | Storleirene i Ildlandet | 40-50 |

Dalen er lett ved byen og veien, og farligere jo lenger ut du går. Nivået på stedet står på kartet og når du går inn i et nytt land.

## 3. Fiendene

### Størrelsen skal si hvor farlig den er

| | I dag | Forslag | Leder |
|---|---|---|---|
| Ulv | 2,6 m | 1,35 m, til hofta på deg | Alfaulv 2,2 m |
| Tusse | 2,5 m | 1,45 m, litt lavere enn deg | Tussehøvding 2,3 m |
| Edderkopp | 2,5 m | 1,3 m. De kommer i sverm | Edderkoppmor 2,8 m |
| Troll | 6,1 m | Som før. Trollet har fortjent det | Trollhøvding 8 m |

### De skal slåss ulikt

Mer liv alene gjør bare kampene lengre. Derfor får hver av dem noe eget:

- **Ulver** løper fortere enn deg (7,2 m/s) og går rundt deg. Alfaen uler, og da kommer flokken. Slår du alfaen først, flykter noen av de andre.
- **Tusser** får tre slag: en som slår, en som kaster stein, og en med skjold som må tas bakfra eller med tungt slag. Vakten blåser i horn hvis den ser deg.
- **Edderkopper** spytter nett som gjør deg treg, og slipper seg ned fra trærne.
- **Troll** er trege, men slår gjennom skjoldet. Du kan løpe fra dem, men ikke bytte slag med dem.

### Hyppigere, men ikke overalt

- Reirene får 3-5 monstre i Dalen og 4-7 lenger ute.
- Ulveflokker og tussepatruljer **går mellom** reirene, så stedet mellom to leirer ikke er tomt.
- Natta gir flere og sterkere fiender (+3 nivåer), men også dobbel sjanse for sjeldne ting.
- Rundt byen, langs veien og på Morgenøya er det fortsatt rolig. Den som er ny på fastlandet, får bare enkle fiender til første natt er over. Den regelen finnes alt i `rolig.ts`.

## 4. Leirer i tre størrelser

| | Hvem | Hva du får | Tid |
|---|---|---|---|
| **Reir** | 3-7 fiender | En liten kiste. Kommer tilbake etter noen minutter | 1-2 min |
| **Leir** | 10-14 fiender med vakter, horn, gjerde og en høvding | Låst kiste. Nøkkelen har høvdingen. Alltid minst én god del | 5-8 min |
| **Festning** | 25-35 fiender i tre ringer, med porter, tårn, fanger og en sjef. Én i hvert land utenom Dalen | Navngitt utstyr som bare finnes der. Ny hver dag | 15-20 min, helst 2-4 sammen |

En leir skal kunne løses på flere måter: snike seg inn om natta, brenne gjerdet, lokke vaktene ut med åte, eller gå rett på. Krukkene finnes fra før, og får endelig en jobb.

Leirene som tar over steder på kartet, bruker det som alt finnes (`lagLeir` i `reir.ts`), men blir så store som leirene i tabellen.

## 5. Utstyr som er verdt å jage

### Tydelige tall

Tre tall går igjen overalt: **Skade**, **Vern** og **Liv**. De står på hver ting, og summen står på figuren din. Alle sammenligninger viser forskjellen: «Skade 9 → 12 (+3)».

Vern blir poeng i stedet for prosent. Et slag blir `skade × 100 / (100 + vern)`. Settene i dag tilsvarer da 25, 49, 89, 127 og 186 vern, og tåler nøyaktig like mye som nå. Poeng kan vokse videre. Prosent kan ikke det: stjerne stopper alt 65 %.

### Tre grunner til å jage videre

1. **Forsterking, +1 til +5.** Embla forsterker alt du har, med deler fra fiender: ulvetenner, tussejern, edderkoppgift, trollblod og høvdingmerker. Hvert steg gir omtrent 5 %. Det mislykkes aldri, og ingenting går i stykker. Kobber +5 er nesten like godt som jern, men aldri bedre.
2. **Navngitte ting.** Hver høvding og sjef har noe eget, med én egenskap du merker. For eksempel *Ulvetann* (hvert tredje slag får fienden til å blø) eller *Trollskinnet* (du blir ikke dyttet). Rundt 15 til å begynne med.
3. **Egenskap for helt sett.** Skinn: du løper litt fortere. Kobber: krukkene rekker lenger. Jern: skjoldet stopper steiner. Glo: den som slår deg, tar fyr. Stjerne: du får liv av å slå.

### Slik blir det gøy å jage, og ikke en jobb

- Hver fiende har en side i **jaktboka**: hva den slipper, og hvor ofte. 10, 50 og 200 slåtte gir en fast belønning.
- Sjeldne ting har en **teller du ikke ser**: har du uflaks lenge nok, kommer den. Ingen skal slå 300 ulver for ingenting.
- **Dusører på tavla:** tre nye hver dag, som «Slå 12 ulver over nivå 5».
- **Mat gir styrke i ti minutter**, som +10 vern eller +15 % skade. Da blir fiske, dyrking og koking verdt noe for den som slåss, og de som ikke vil slåss, får noe å selge.

### Det vi holder fast ved

- Utstyr mister du aldri. Bare sekken kan tapes.
- Ingenting kjøpes for ekte penger, og det finnes ingen kister med tilfeldig innhold til salgs.
- Konseptet sier at den sterkeste slår tre ganger så hardt som en ny elev. I dag er det 2,6 ganger fra klubbe til stjernesverd. Med +5 og navngitte ting blir det rundt 3,5. **Det er en liten endring av den regelen.** I PvP i Tåkelandet teller derfor ikke forsterkingen, så en ny elev fortsatt har en sjanse.

## 6. Rekkefølgen

Hver del kan legges ut for seg selv.

| Del | Innhold | Du merker |
|---|---|---|
| **1. Tenner** | Nivå, navn, farge og livsstripe på fiendene. Kampnivå på deg. Nye størrelser. Ulver som løper fortere enn deg. Større flokker | Dalen er farlig med en gang |
| **2. Tall** | Skade, Vern og Liv på alt utstyr. Vern som poeng. Kampnivå i sekken og i smia | Du ser hvorfor du vil ha bedre utstyr |
| **3. Jakt** | Deler fra fiender, forsterking +1 til +5, jaktbok og dusører | Det lønner seg å slå flere |
| **4. Leirer** | Leirer med vakter, horn og høvding. Tusser som kaster og bærer skjold. Navngitte ting | Noe å planlegge |
| **5. Festninger** | Én i hvert land utenom Dalen, laget for flere sammen. Mat som gir styrke. Egenskaper for sett | Noe å samle venner til |

**Del 1 og 3 bør komme tett.** Farligere fiender uten bedre belønning blir fort bare irriterende.

**Oppdateringen av skjermen:** Reglene i del 1-3 kan bygges uten å røre vinduene. Merkene over fiendene ligger i verden, ikke i vinduene, og kan også lages nå. Tall i sekken, smia og på figuren venter til den andre chatten er ferdig. Den trenger plass til kampnivå, Skade, Vern og Liv på figuren, og «nå → ny» på hver ting.

## 7. Slik vet vi at det er passe vanskelig

`balanse.test.ts` får disse målene. Prøve-eleven spiller hver kamp 30 ganger:

| Kamp | Skal gi |
|---|---|
| Reir på ditt nivå | Vinner minst 95 %, og har 50-70 % av livet igjen |
| Leir på ditt nivå, alene og uten krukker | Vinner 30-50 % |
| Samme leir med ett metall bedre | Vinner minst 85 % |
| Reir 7 nivåer over deg | Vinner under 10 % |
| Ny elev uten utstyr mot én ulv ved byen | Vinner alltid |

Noen kamper er prøvd med dagens regler og bare sterkere fiender. De viser at trappa finnes, når flokkene er store nok:

| Kamp (seier / liv igjen i snitt) | Skinn | Kobber | Jern | Glo |
|---|---|---|---|---|
| 5 ulver, 1,6 ganger så sterke | 100 % / 52 % | 100 % / 72 % | 100 % / 86 % | 100 % / 90 % |
| 5 edderkopper, 1,9 ganger | 17 % / 4 % | 90 % / 25 % | 100 % / 59 % | 100 % / 70 % |
| 5 ulver, 2,8 ganger | 20 % / 4 % | 97 % / 34 % | 100 % / 65 % | 100 % / 73 % |
| 2 troll, 2,4 ganger | 0 % | 0 % | 23 % / 6 % | 90 % / 26 % |

Prøve-eleven sier ikke om det er gøy. Etter del 1 må noen elever prøve den første timen på fastlandet.

## 8. Teknisk

- **Nivået trenger ingen ny beskjed.** Det regnes ut av arten, `styrke` og `stor`, som alt sendes i `pakkKryp`.
- **Nye arter er farligere å legge til.** Arten sendes som et tall, og en nettside som har vært åpen siden før oppdateringen, kjenner ikke det nye. Steinkasteren og skjoldtussen lages derfor først som `tusse` med et ekstra merke.
- **Tegningen har et tak.** `scene/monstre.ts` har plass til 24 kropper av hver art og 12 edderkopper på en gang. Festningene krever mer, og fart må måles med `?fart` på en ekte Chromebook.
- **Tjeneren** bruker de samme reglene. Flere fiender gir større pakker ut, men gratisnivået teller beskjeder inn. Det må likevel måles på nytt, siden mer kamp gir flere slag, og hvert slag er en beskjed. I dag er det 248 forespørsler i timen per elev som slåss sammen med andre.
- **Lagringen:** forsterkingen er ett tall per plass og settes til null hos dem som spiller fra før. Tjeneren må ha tak på den, slik den har for penger og erfaring.
- **Rekkevidde og treffsone** må krympe sammen med kroppen, ellers slår små ulver fra for langt unna.
- **Tjeneren legges ut før nettsiden,** som `cloudflare/taakelandet/LESMEG.md` sier.
