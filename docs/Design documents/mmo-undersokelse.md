# Undersøkelse: et MMO for alle elevene

*Desember 2026. Dette er en undersøkelse, ikke en byggeplan som er godkjent. Ingenting i appen er endret.*

**Prøv stilprøven:** https://claude.ai/artifact/QCY8p2JjDLQ2wxesHiRCns (privat lenke, bare eieren ser den).
Koden ligger i `Ideer/spill/landnam/`.

![Kveld ved bålet med 60 figurer](../../Ideer/spill/landnam/bilder/baal-60.webp)

## 1. Kort svar

Ja, det går an, og det trenger ikke bli dyrt. Tre valg avgjør om det lykkes:

1. **En ekte server.** Serveren må eie penger, varer og treff. Da blir det vanskelig å jukse, og varer blir ikke borte.
   Dagens Firebase-løsning holder ikke til dette. Cloudflare, som prosjektet alt bruker, gjør det.
2. **Én verden per klasse, ikke én for alle.** 5-60 elever som kjenner hverandre er morsommere enn 300
   fremmede. Det er også tryggere. Klasseverdenene møtes gjennom handel og felles hendelser.
3. **Lite innhold, mye samspill.** Dybden skal komme av at få ting virker på hverandre, ikke av hundre
   oppdrag noen må skrive.

Anbefalingen er å bygge **én kveld** først: én klasse, ett tun, tre ting å gjøre, én kamp. Er den ikke gøy
med fem ekte elever, blir den ikke gøy med tre hundre.

## 2. Hva jeg prøvde

| Spørsmål | Svar | Hvordan |
|---|---|---|
| Tåler en server mange elever? | Ja. 120 på samme sted brukte 31 % av én prosessorkjerne, og 99 av 100 svar kom på under 41 ms. | Lagde en liten verden med 120 monstre og koblet til roboter |
| Holder økonomien seg ærlig? | Ja. 602 handler med 120 roboter, ikke én vare for mye eller for lite. | Talte alt før og etter |
| Tåler skolenettet det? | Mengden er liten nok: rundt 1 kB i sekundet per elev til vanlig, 8 kB når 120 står i en klynge. Ikke prøvd på et skolenett. | Målte det som ble sendt |
| Virker økonomien både for én og for 300? | Bare med et handelsskip som alltid kjøper og selger. Uten det manglet eneeleven noe 97 % av dagene, med det 20 %. | Enkel simulering med gjettede tall |
| Kan det bli nydelig med 60 på skjermen? | Ja, se stilprøven. | Bygde den |
| Tåler en Chromebook det? | Regnetiden gjør det. Skjermkortet er ikke testet. | Se under |

Stilprøven med 60 figurer på 1366×768, mot grensene prosjektet alt har for mikrospill:

| | Målt | Grense |
|---|---|---|
| Tegnekall | 28 | 350 |
| Trekanter | 307 000 | 700 000 |
| Regnetid per bilde, prosessor bremset 4× | ca. 11 ms | 22 ms |

Regnetiden er summen av to midtverdier: spillet (2,6 ms) og tegningen (8,6 ms). Målingene er gjort på en
datamaskin uten skjermkort. **De sier ikke hvor jevnt bildet går på en ekte Chromebook.** Det må testes på en.

## 3. Forslaget: Landnåm

Klassen går i land på et tomt Island i 874. Ingen konge, ingen by, ingenting ferdig. Alt som finnes etter
seks uker, har elevene laget.

### En kveld i spillet

1. **Dag:** Hogg bjørk, hent myrmalm, sank, fisk, stell sauer.
2. **Ettermiddag:** Lag ting i smia, veven og på kjøkkenet. Handle på torget.
3. **Kveld:** Spis ved bålet. Maten gir styrke til natta.
4. **Natt:** Draugene (døde som går igjen i sagaene) kommer. De bærer materialer du ikke finner ellers.
5. **Morgen:** Bygg videre på skipet, hallen eller tingplassen sammen.

Én runde tar et kvarter til tjue minutter i det ferdige spillet. Den skal kunne avbrytes når som helst.

### Den ene ideen som gir dybde

**Pengene er vadmel**, altså tykt ulltøy. Slik var det i virkeligheten på Island. Vadmel kommer fra sauer.
**Men sauene beiter ned skogen**, og skogen er det alle trenger til ved, trekull og skip.

Da blir den raskeste veien til å bli rik også den som ødelegger for alle. Klassen må finne ut av det selv,
og de kan vedta lover på tinget: hvor mange sauer hver får ha, hvor mye som kan hogges. Skogen forsvant på
ordentlig. Island hadde skog på en fjerdedel eller mer av landet da folk kom, og rundt én prosent bjørk i
dag. Beiting er en hovedgrunn.

Læringen ligger altså *i* spillet. Ingen quiz stopper moroa. Forskning på mattespill fant at elever lærte
mer når faget var en del av selve spillet, enn når det kom som spørsmål mellom rundene.

### Hva det har av det du ba om

| Ønske | Slik blir det |
|---|---|
| **Økonomi** | Vadmel som penger. Boder på torget som selger mens du er på skolen. Pris etter hvor mye som finnes. |
| **Crafting** | Alt utstyr lages av elever. Monstre slipper aldri ferdige våpen, bare materialer. |
| **Forbruk** | Mat gir styrke og blir spist opp. Ved brennes om vinteren. Øks og skjold slites. |
| **Items** | Få typer, men synlige: en ny kappe eller øks ses av alle. Smedens navn står på tingen. |
| **Rollespill** | Ingen klasser å velge. Du blir god i det du gjør, men kan bare bli mester i to ting. |
| **Combat** | Slag, rull og skjold. Alle slag varsles med rød ring på bakken. Tid og plassering slår nivå. |
| **Juicy** | Treff med kort frys, ristende trær, gnister, varer som suges inn med stigende toner. |

### Gøy alene, bedre sammen

- **Alene virker alt.** Handelsskipet fra Norge kjøper og selger alltid. Monstrene blir færre når du er alene.
- **Hjelp koster aldri noe.** Hogger to det samme treet, får begge full ved. Slår ti en draug, får alle ti sin
  egen belønning. Da blir det alltid en god nyhet at noen kommer.
- **Du trenger de andre, uten å måtte avtale noe.** Du er smed, naboen vever. Dere handler gjennom boden selv om
  dere aldri er på samtidig.
- **Store ting gjøres sammen.** Skipet, hallen og haugkongen er for store for én, og alle ser hvem som hjalp.
- **Læreren kan starte en hendelse** for hele klassen: en storm, et skip fra Norge eller et stort monster.
- **Kamp mellom elever** finnes bare som holmgang: en duell begge har sagt ja til, uten at noen taper varer.

### Sesonger

En verden varer rundt seks uker: landnåm i 874, Alltinget i 930, kristningen rundt år 1000. Så tar klassen
farvel, og en ny, tom verden begynner. Det løser to problemer på en gang: priser som løper løpsk, og elever
som kommer sent og aldri tar igjen de andre. I simuleringen endte de som begynte i uke fire med under
halvparten av pengene til resten. Navnet, utseendet og bragdene dine tar du med deg.

### Hvor det passer i skolen

Samfunnsfag etter 10. trinn: bærekraft, arbeid og forbruk, lover og normer, politisk system (mål 11, 12, 18
og 19). Historie: vikingtiden. KRLE: norrøn tro og kristningen. Boka har alt en artikkel om landnåmet og
Alltinget i `oppdagelsesreiser.json`.

![Haugkongen mot 60 elever](../../Ideer/spill/landnam/bilder/haugkongen-60.webp)

## 4. Teknikken

| Del | Valg | Hvorfor |
|---|---|---|
| Server | Cloudflare Durable Objects, ett per klasseverden | Hver verden er én liten server med egen database. Den sover når ingen spiller. Prosjektet har alt konto og utrulling dit. |
| Nettrafikk | Serveren sender 10 ganger i sekundet, og bare det som er i nærheten og har endret seg | 7 byte per figur. Det er derfor 60 elever går greit. |
| Grafikk | Three.js, skrått ovenfra, enkle former med godt lys | Alle figurene deler tegnekall, så 60 koster nesten det samme som 12. Alt er tegnet i kode. |
| Innlogging | Tre-ords-koden fra «Min læring» pluss en klassekode fra læreren | Ingen konto, ingen e-post |

**Hvorfor ikke Firebase, som i Minnevokteren?** Der regner hver elevs nettleser ut resultatet og skriver det
selv. Det er greit for en felles hall, men i en økonomi betyr det at én elev med litt kunnskap kan gi seg
selv ubegrenset med penger. Gratisversjonen tåler dessuten bare 100 samtidige, og hver besøkende på
nettstedet teller med.

**Hvorfor ikke la elevenes maskiner snakke direkte sammen, som i Krigsringen?** Da dør verden når verten
lukker lokket, og mange skolenett stopper det.

## 5. Hva det koster å drive

Det finnes et gratisnivå. Betalt nivå koster minst 5 dollar i måneden. Mitt regnestykke:

- **En klasse som prøver:** gratis. Gratisnivået holder til rundt 110 spilletimer i døgnet.
- **300 elever, 20 timer hver i måneden, 10 klasseverdener:** rundt **12 dollar i måneden**.

Regnestykket bygger på at hver elev sender fem små meldinger i sekundet, og at Cloudflare regner 20 slike som ett
kall. Meldinger ut til elevene er gratis. Prisene er hentet gjennom søk i Cloudflares egne sider, ikke lest
direkte. Sjekk dem før du bestemmer deg.
Går gratisnivået tomt, stopper spillet til midnatt (UTC). Det er altså ingen fare for en overraskende regning
der, men det er en dårlig opplevelse.

## 6. Personvern og den nye loven

Regjeringen sendte 18. desember 2026 et lovforslag til Stortinget om aldersgrense på sosiale medier
(Prop. 40 L (2026-2027)). Det er ikke vedtatt. Grensen er satt til året eleven fyller 16. Sosiale medier er
der tjenester der brukere kan lage profil, knytte kontakt med andre og dele eget innhold. Et unntak for spill
fra et tidligere utkast er tatt ut. Jeg fant ikke noe unntak for skolen.

Derfor bør spillet være bygd slik at det ikke er et sosialt medium, uansett hva som blir vedtatt:

- ingen chat, bare faste tegn: hei, hjelp, kom hit, bra jobba
- ingen vennelister, ingen profilsider, ingen opplasting
- navn fra navnevakten i Minnevokteren
- bare elever med klassekoden kommer inn i verdenen

Skolen er ansvarlig for personopplysningene når spillet brukes i undervisningen. **Dette er min lesning, ikke
juridisk råd.** Spør personvernombudet i kommunen før andre skoler tar det i bruk.

## 7. Hva de forrige spillene lærte oss

| Spill | Lærdom | Følge her |
|---|---|---|
| Minnevokteren | Mange systemer ble brukt én gang. Testene var grønne på et spill som frøs. | Tre handlinger som brukes overalt. En robot spiller hele løpet med ekte taster. |
| Makthjulet | Lykkehjulet skapte prisgalopp, og det manglet steder å bruke penger. En handel som stoppet halvveis, kunne lage eller slette varer. | Forbruk bygges samtidig med inntekt. Handel er alt eller ingenting, på serveren. |
| Krigsringen | Verden er borte når verten går. Å stå stille lønte seg. | Egen server. Monstre som tvinger deg til å flytte deg. |
| Kjøpmannen | Balansen ble prøvd med roboter først. | Samme metode: økonomien simuleres før den tegnes. |

## 8. Andre veier jeg vurderte

- **Bygg ut Minnevokteren.** Raskest i gang. Men uttrykket er enkel pikselgrafikk, og økonomien ville bygget på
  noe elevene kan jukse med. Serveren må lages uansett.
- **Bryggen og hansaen.** Kan bruke økonomien fra Kjøpmannen og husene fra Bryggen 1429. Godt handelsspill, men
  svakere grunn til å slåss og til å bygge noe sammen. God som andre sesong.
- **Én stor verden for alle skolene.** Ser flott ut på papiret. I praksis er den tom utenom skoletid, vanskelig å
  passe på, og verst stilt om loven strammes inn.

## 9. Planen, med stopp underveis

Hvert steg har en prøve. Består det ikke, stopper vi eller endrer retning.

| Steg | Hva | Prøven før neste steg |
|---|---|---|
| 0. Stilprøven *(ferdig)* | Ser og kjennes det riktig ut? | Du liker det, og det går jevnt på en ekte skole-Chromebook |
| 1. Én kveld sammen | Ekte server, 2-8 elever, tre handlinger, én kamp, ett felles skip | Elevene spør om å få spille igjen |
| 2. Én uke | Bod, slitasje, mat, handelsskip, tre-ords-kode | Noen logger på uten å bli bedt om det. Prisene holder seg. |
| 3. Én sesong, én klasse | Vinter, lover på tinget, kristningen, lærerknapp | Klassen kan fortelle hvorfor skogen forsvant |
| 4. Alle klassene | Handel mellom verdener, felles hendelser | Drift og personvern er avklart |

Steg 1 er det viktigste. Der får vi vite om det er gøy, og det meste av teknikken er på plass etterpå.

## 10. Det jeg ikke vet

- Hvordan serveren oppfører seg hos Cloudflare. Testen kjørte med Cloudflares eget program, men på min maskin.
- Om bildet går jevnt på en ekte Chromebook. Jeg har ikke hatt en.
- Om skolenettet slipper forbindelsen gjennom. Bruk et eget navn under haaland.de, ikke Cloudflares standardnavn.
- Om det er gøy i uke fire. Det kan bare elever svare på.
- Hvor mange som spiller samtidig. Tallene over tåler langt mer enn jeg tror det blir.
- Hva Stortinget vedtar.

## 11. Det du må bestemme

1. **Er Landnåm riktig verden?** Teknikken er den samme uansett. Verdenen er ditt valg.
2. **Skal det brukes i timen, hjemme eller begge deler?** Jeg har tegnet for begge.
3. **Er det greit med rundt 5-12 dollar i måneden** når flere klasser er med?

## Kilder

- Durable Objects, [priser](https://developers.cloudflare.com/durable-objects/platform/pricing/), [grenser](https://developers.cloudflare.com/durable-objects/platform/limits/) og [råd om bruk](https://developers.cloudflare.com/durable-objects/best-practices/rules-of-durable-objects/)
- Firebase, [grenser](https://firebase.google.com/docs/database/usage/limits) og [priser](https://firebase.google.com/pricing)
- [Prop. 40 L (2026-2027)](https://www.regjeringen.no/no/dokumenter/prop.-40-l-20262027/id3197528/) og [pressemeldingen](https://www.regjeringen.no/no/aktuelt/regjeringa-sender-lov-om-aldersgrense-for-sosiale-medium-til-stortinget/id3197762/)
- [KS om hvem som har ansvaret for elevdata](https://www.ks.no/fagomrader/digitalisering/utviklingsprosjekter/skolesec/definisjon-av-roller/)
- Ducheneaut m.fl. 2006, [Alone Together?](https://dx.doi.org/10.1145/1124772.1124834): mange liker MMO-er fordi andre er *der*, ikke fordi de spiller tett sammen
- Guild Wars 2: [alle som hjelper, får full belønning](https://wiki.guildwars2.com/wiki/Guild_Wars_2_Design_Manifesto) og [egne ressurser til hver spiller](https://www.engadget.com/2012-07-03-arenanet-explains-golden-rules-of-guild-wars-2.html)
- Om [inntekt og forbruk i spilløkonomier](https://gamedeveloper.com/design/the-f-words-of-mmos-faucets) og [prisvekst](https://www.tentonhammer.com/articles/how-virtual-economies-handle-inflation-in-modern-sandbox-mmos)
- Habgood og Ainsworth 2011, om læring inne i spillet, omtalt hos [KQED](https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game)
- [Islands skoger gjennom historien](https://www.skogur.is/en/forestry/forestry-in-a-treeless-land/history-of-forests-in-iceland), [vadmel som penger](https://en.wikipedia.org/wiki/Wadmal) og [landvettene](https://en.wikipedia.org/wiki/Landv%C3%A6ttir)
