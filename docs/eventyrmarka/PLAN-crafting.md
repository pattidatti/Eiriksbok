# Eventyrmarka: crafting, ferdigheter og hjemmet

Status: gjennomgang og forslag, 30. desember 2026. Gruvene (steg 0) er bygd på grenen, men ikke lagt ut. Resten er ikke bygd. Koden ligger i `src/features/taakelandet/`.

**Hele ideen:** Monstrene gir deler, landet gir metall, og hjemme setter du det sammen. Da kan du gå litt lenger ut.

## 1. Slik står det til

Tallene er regnet ut med spillets egne regler. Vinduene er sett i 1366×768, med en figur på kampnivå 14. Ingen elever er spurt.

| Spørsmål                           | Svar                                    | Hvorfor                                                                                                                                  |
| ---------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Hvordan leveler man?               | Tydelig i starten, tomt etterpå         | Du øver ved å gjøre tingen. Men belønningene slutter lenge før nivå 99 (del 2)                                                           |
| Er det gøy?                        | Ute ja, ved benken nei                  | Trær faller og river med seg andre, malm kan sprenges, og fisken må tas i rett øyeblikk. Å smi, koke, sy og brygge er ett trykk på «Lag» |
| Er ressursene lette å finne?       | Ja når du er der, nei når du leter      | Riktig land har mye. Men bare prøvene viser vei. Kartet viser nivået på landet, ikke hva som finnes der                                  |
| Er det lett å forstå?              | Stort sett                              | Malm, barre, sverd er klart. «Øv på å smi: lag kobberøks først» er bra. Låste oppskrifter viser ikke hva de koster                       |
| Er det du lager, nyttig?           | Utstyr ja, mat og krukker stadig mindre | De ble ikke med da fiendene fikk nivå (del 3)                                                                                            |
| Ser du nivåer og hva du låser opp? | Nesten                                  | Lista finnes for hver ferdighet, men oversikten er ødelagt på Chromebook-skjerm, og noe mangler i den (del 6, steg 1)                    |
| Er det synergier?                  | Sterke i kamp, svake i crafting         | Krukkene virker på hverandre i femten par. Ferdighetene trenger hverandre lite, og et helt sett gir bare et navn og litt glans           |
| Er huset relevant?                 | Litt                                    | Du blir uthvilt og lærer 30 % fortere i 3-13 minutter. Benkene hjemme er helt like dem i byen                                            |
| Er monstrene med?                  | Lite                                    | En ulv på nivå 60 slipper det samme som en på nivå 1. Glo- og stjerneutstyr trenger ingenting fra monstre                                |

## 2. Ferdighetene går tomme

Alle elleve går til 99. Siste nivå som gir noe nytt:

| Koke | Brygge | Dyrke | Fiske | Snekre | Slåss | Sy  | Hogge | Klatre | Grave | Smi |
| ---- | ------ | ----- | ----- | ------ | ----- | --- | ----- | ------ | ----- | --- |
| 10   | 9      | 12    | 14    | 14     | 20    | 24* | 25    | 30     | 32    | 37  |

\* Salene bruker Sy helt til nivå 36, men står ikke i lista. Slåss gir også litt skade, liv og vern på hvert nivå.

- Fra brygge 9 til 99 er det rundt 158 000 oljekrukker, og ingenting å glede seg til.
- Sju slags trær gir alle «Tre», og alle vann gir samme «Fisk». Å reise langt gir derfor lite nytt for hogging og fiske.

**Utstyret er for lite til 300 timer:**

- Alt av kobber, jern, glo og stjerne krever rundt 132 malmsteiner til sammen. Det er omtrent en time med hakking, etter mitt anslag.
- Det nærmeste jernet ved Passet står der fiendene er nivå 35. En elev i kobber er rundt nivå 12. Fra 12 til 36 er det 23 timer med kamp uten noe nytt å smi, om du ikke sniker deg til jernet.
- Har du stjerneutstyr på nivå 70, er det 178 timer igjen uten en eneste oppgradering.

Timene bygger på 120 slåtte i timen, som i fare-planen. Det tallet er fortsatt ikke målt.

## 3. Mat og krukker sakker etter

| Nivå | Urtesuppe gir | Ildkrukke tar av en ulv på samme nivå |
| ---- | ------------- | ------------------------------------- |
| 1    | 75 % av livet | Alt                                   |
| 30   | 38 %          | 61 %                                  |
| 50   | 28 %          | 42 %                                  |
| 99   | 18 %          | 27 %                                  |

Ulven løper fritt i målingen, uten at noen slår den. Olje og ild sammen tar fortsatt hele ulven på alle nivåer. Det bør vi beholde.

## 4. Det som skal binde alt sammen

1. **Slå monstre.** De slipper en del som bare de har, og bedre deler lenger ute.
2. **Hent metall** i det samme landet.
3. **Forsterk utstyret** med delen og metallet. Nye trinn kommer rundt hvert femte kampnivå, ikke hvert tjuende.
4. **Lag mat og krukker** til neste tur. De virker like godt på nivå 80 som på nivå 1.
5. **Bygg ut hjemmet**, så alt dette går bedre der enn i byen.

## 5. Forslagene

### Forsterking

- Hver ting kan forsterkes tre ganger: Kobbersverd, Kobbersverd +1, +2 og +3. Så kommer jern.
- Det koster 2-6 barrer og noen monsterdeler. Du ser alltid hva du får: «Skade 9 → 10 (+1)».
- Styrken ligger **mellom** trinnene vi har, så balansen i fare-planen holder. Bare stjerne +1 til +3 går over dagens topp, og må prøves i `balanse.test.ts`.

| Del          | Fra                | Brukes særlig til      |
| ------------ | ------------------ | ---------------------- |
| Ulvetann     | Ulver              | Våpen                  |
| Tussespenne  | Tusser             | Hjelm og skjold        |
| Giftkjertel  | Edderkopper        | Våpen og krukker       |
| Trollskjell  | Troll              | Klær og skjold         |
| Høvdingmerke | Høvdinger i leirer | Siste forsterkning, +3 |

Fem deler er nok. Metallet avgjør hvor langt ute du må, så delene trenger ikke egne utgaver for hvert land. Sekken har bare 24 plasser.

**Hele sett får en virkning**, for eksempel: skinn gjør deg raskere, jern gjør at du ikke dyttes, glo tåler ild. Én setning for hvert sett.

### Mat og krukker

- Mat gir en del av livet: stekt fisk 33 %, stek 40 %, fiskesuppe 55 %, urtesuppe 75 %. Det er nesten som i dag på nivå 1.
- Brann vokser med nivået på fienden. Kjempene og sjefene får et tak, så ingen brennes i hjel på ett kast.
- Et måltid før turen virker i ti minutter. Suppe gir vern, stek gir skade, fisk gir pust. Bare ett om gangen.

### Hjemmet

Byen skal alltid være nok. Hjemmet skal være **bedre**.

- **Benker i tre trinn.** Trinn 2: hver fjerde ting koster ikke metall. Trinn 3: forsterking koster halvparten. De koster jern, silke og monsterdeler, som huset ikke bruker i dag.
- **Venner kan bruke dem.** Da får valgene «alle», «venner» og «mot betaling» endelig mening.
- **Trofeer.** I dag kan bare Haugkallens hode henge på veggen. Rimkallen, Glokallen og Barkekallen skal også dit. Hvert hode gir litt: +2 % XP mot slike fiender.
- **Skyss hjem** fra torget. I dag går vogna bare til landsbyer og kjemper.
- **Flere vekster** i åkeren: kål og løk til mat, lin til klær.

Monstre skal fortsatt aldri ødelegge huset. Det er bestemt i konseptet.

### Morsommere ved benken

Ett lite grep, likt overalt: metallet gløder, og du slår når fargen er rett. Tre slag, rundt fem sekunder.

- Treffer du, får du litt ekstra: mer XP og av og til en barre tilbake. Bommer du, får du tingen likevel.
- Det samme i gryta (rør når det koker) og ved krukkene (stopp når den er full).
- «Alle» lager mange på en gang uten spillet og uten ekstra. Ingen skal slå tre slag for tjue barrer.

### Noe å nå hele veien til 99

- Noe nytt minst hvert femte nivå til 40 og hvert tiende etterpå, i alle ferdigheter.
- Ved og fisk får sorter etter land. Trærne er alt tegnet. Eik, gran og tåketre blir til ulike skjold, skaft og hus.
- På 99 får du en kappe for ferdigheten, som alle kan se.

### Oppdragene

Hvert nytt oppdrag skal kreve at du **lager** noe som brukes i oppdraget. «Bryllupet i berget» kan for eksempel kreve at du syr halen selv, av skinn og silke.

### Bestemt av eieren

Hjemmet skal være **bedre enn byen**, aldri nødvendig. Gruvene kom først.

## 6. Rekkefølgen

### Steg 0: Gruvene (bygd)

Én malm per stein. Steinen går i stykker for hvert slag, forsvinner når den er tom, og kommer tilbake etter en fast tid. Bedre hakke gir fart, og nivået sier hva du klarer. Hver gruve ligger ved den basen der malmen trengs, se `VERDENSPLAN.md`, del 3.

| Gruve              | Hvor                      | Malm        | Grave | Tilbake etter |
| ------------------ | ------------------------- | ----------- | ----- | ------------- |
| Kobbergruva        | Rett utenfor vestporten   | Kobber      | 1     | 30 s          |
| Jerngruva          | Ved Passet på Fjellet     | Jern        | 12    | 50 s          |
| Frostgruva         | Ved Isen på Fjellet       | Iskrystall  | 8     | 40 s          |
| Glogruva           | Ved Askeveien i Ildlandet | Varmestein  | 24    | 65 s          |
| Edelsteingruva     | Ved Glohavna i Ildlandet  | Edelsteiner | 40    | 65 s          |
| Stjernegruva       | Ved Sørtåka               | Stjernemalm | 32    | 70 s          |
| Trappebruddet      | Ved Åsene                 | Kobber      | 1     | 30 s          |
| Den druknede gruva | Ved Elva                  | Kobber      | 1     | 30 s          |
| Stillasgruva       | Ved Fossen på Fjellet     | Jern        | 12    | 50 s          |
| Lavarøret          | På veien mot Krateret     | Varmestein  | 24    | 65 s          |
| Geoden             | Over Glohavna             | Edelsteiner | 40    | 65 s          |
| Beinrommet         | Ved Østtåka               | Stjernemalm | 32    | 70 s          |
| Krystallskogen     | Ved Nordtåka              | Stjernemalm | 32    | 70 s          |
| Steinstubben       | Ved Vesttåka              | Stjernemalm | 32    | 70 s          |

De åtte siste kom 31. desember 2026, etter ønske fra Eirik om flere og ulike gruver. Formene deres ligger i `scene/gruvevarianter.ts`. Skogen og Kysten har fortsatt ingen gruve, for der er det tre, skinn og ting fra havet som er materialene.

- Malmen stikker ut av berget, aldri i en ring. Hver gruve har sin egen form: en knaus, en gang inn i fjellet, en hule under breen, søyler med glød bak, falne stjerner i et stup og ei grotte der taket har rast. De ligger inntil ekte fjellvegger i landet. Er du på nivået gruva er laget for, venter du under 15 sekunder etter en runde.
- Hvert slag er ett trykk, eller du holder knappen inne. Grus spruter litt før en stein er tilbake.
- Hver malm har sin egen form i `scene/malmsteiner.ts`, i to utgaver og tre trinn: hel, og slått løs på to ganger.
- Navnet på steinen sier hva du mangler før du slår.
- Grave gir noe nytt helt til 99: nye evner på 50, 60, 70, 80, 90 og 99.
- Edelsteiner kan bare selges ennå. De får en bruk i steg 3 (forsterking).
- **Mangler fortsatt:** mer å bruke malmen til, og ny malm etter Grave 40.
- Tallene står i `HENT` i `regler/natur.ts`, stedene i `regler/gruver.ts`. Berg, årer og ting ligger i én liste per gruve, og testen passer på at du når all malm. Tjeneren må ut før nettsiden, for edelsteinen er en ny ting.

| Steg                        | Innhold                                              | Størrelse           |
| --------------------------- | ---------------------------------------------------- | ------------------- |
| **1. Rydde**                | Se lista under                                       | Liten               |
| **2. Mat og krukker**       | Prosent av livet, brann etter nivå, måltid før turen | Liten               |
| **3. Deler og forsterking** | Fem deler, tre forsterkninger, sett som virker       | Stor. Gir mest      |
| **4. Hjemmet**              | Benker i trinn, trofeer, skyss hjem, vekster         | Middels             |
| **5. Benkene**              | Det lille slagspillet                                | Middels             |
| **6. Til 99**               | Belønninger, ved og fisk etter land                  | Stor, kan deles opp |

**Steg 1 er dette:**

- Oversikten over ferdigheter er kuttet: Fiske, Koke og Klatre ligger halvt utenfor vinduet. Rutenettet i `stil/vindu.css:500` har fortsatt plass til bokryggen fra da vinduet var en bok.
- Låste oppskrifter skal vise hva de koster (`benk.tsx`, `Valgt`).
- Trykk på en ting du mangler, og få «Vis meg veien». Reglene for det finnes alt i `regler/veien.ts`, men bare prøvene bruker dem.
- Kartet viser hva som finnes i et land du har vært i.
- Salene, og hvilken hakke malmen krever, skal stå i lista over det du låser opp.
- `LAASER` i `ting.ts` lover «Snarveier over fjellet» på Klatre 20 og «Hylla bak fossen» på 50. Ingenting bruker den. Lag dem i steg 6, eller fjern den nå.

## 7. Teknisk

- **Utstyret lagres som ett tall fra 0 til 5** og sendes til de andre. Forsterking bør ligge for seg selv, så eldre utgaver av siden fortsatt virker. Tjeneren må kjenne grensene.
- **Nye ting må ut til tjeneren før nettsiden**, ellers kan den avvise sekken.
- **Kamp mellom elever** teller bare utstyr. Forsterking gjør forskjellen større der, og må prøves.
- **Balansen** prøves med eleven i `balanse.test.ts` for hvert nytt trinn.
- **Gratisnivået** hos Cloudflare: ingen av forslagene trenger nye faste beskjeder, men monsterdeler og måltid må måles.

## 8. Slik vet vi at det virker

- En elev på kampnivå 5 til 75 har alltid noe å lage innen to timer med kamp på lave nivåer, og fem på høye.
- En urtesuppe og en ildkrukke er verdt like mye på nivå 80 som på nivå 10.
- Fra en oppskrift til pil mot det du mangler: høyst to trykk.
- Vi ser på ekte elever: Lager de noe uten å bli bedt om det? Drar de hjem av seg selv?
