# Rapport: Klostrene som glassmaleri

Hele filmen, 29 replikker, 434 ord, 275 sekunder (4:35). Filene ligger i R2 under `video/klostrene/`: `film-1080.mp4` (170 MB), `film-720.mp4` (85 MB), `film-720-med-tekst.mp4` (83 MB) og `tekst.vtt`.

## Ideen

Oppdraget var å vise at glassmaleriet bærer en hel film. Derfor er alt ett sammenhengende glass, og kameraet går gjennom det uten ett eneste klipp. For at det ikke skal bli ensformig, har hver del sin egen farge, sin egen størrelse og sin egen type vindu:

| Tid | Bilde | Veien videre |
|---|---|---|
| 0:00 | Natt i blått: bjella, sovesalen, trappa og kirken i ett tverrsnitt | Inn i rosevinduet |
| 0:41 | Døgnhjulet: munk og nonne, tre løfter, Benedikt, åtte bjeller | Ned fra hjulet til vinduet under |
| 1:16 | Skriverommet: nærbilde av pennen, bjella, fire årstider, nye munker, antikken | Ut gjennom en åpen bue |
| 2:15 | Hagen, bakeriet, plogen, hele klosteret med rommene som tennes | Klosteret blir en prikk på kartet |
| 2:37 | De 32 klostrene, og bøker som seiler mellom Bergen og Frankrike | Ned i det grønne på Østlandet |
| 2:56 | Gaven, bønnen, 40 av 100 jordlapper som blir gull, kista | Sola går ned, og kongen reiser seg |
| 3:28 | 1536: sprekken, hånda som tar jorda, bøkene, steinene som blir et annet hus | Vi ser at alt var et vindu i en mur |
| 3:59 | Glasset faller ut. Ruinen i dagslys, malt uten bly | En jente leser, og bitene kommer tilbake |

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 20.15 til 22.37 UTC, to timer og 22 minutter. Omtrent halvparten var venting på rendring |
| Et bilde i skyøkta | 0,6 til 0,8 sekunder med fire rendringer samtidig |
| Et bilde hos GitHub i 1080p | rundt 2,5 sekunder (median, medregnet installering). Grensen er 6 |
| Kjøringen som ble levert | 69 minutter, fordi bitene delte plass med andre jobber |

Det var to kjøringer. Jeg avbrøt den første fordi kameraet gikk for fort forbi skrivepultene.

## Porter

Alle er grønne, både lokalt og på den ferdige fila hos GitHub: 434 ord, 275 sekunder, 56 % tale, 21 pauser på minst tre sekunder, ingen harde klipp, ingen svarte eller hvite bilder, og 0,3 sekunder som lengste stille bilde. `kontroll.py` finner ingen hopp.

## Fornøyd med

- Overgangene. Glassbitene ligger i ro når vi bytter verden, så du ser ikke hvor den ene slutter.
- Slutten: glasset faller uten musikk, og kommer tilbake fra boka.
- Klosteret der rommene tennes når stemmen nevner dem.
- Jordlappene. Det er nøyaktig 40 av 100, så prosenten kan telles.
- Én melodi følger boka: munkene synger den, lutten og strykerne overtar, og harpa finner den igjen. Bjella er stille fra 1536 til siste bilde.

## Ikke bra nok

- Alle ansikter er tegnet i samme vinkel (tre kvart), og munkene ligner hverandre. Uttrykkene er små.
- De første 35 sekundene er veldig blå. Folk er små i bildet der.
- Munkene reiser seg stivt fra sengene, og går litt som brikker.
- Kameraet går fortsatt ganske raskt forbi skrivepultene (1:55 til 2:02). Murmønsteret gjør at det føles raskere. Det er ingen bevegelsesuskarphet.
- Båten på kartet seiler over Storbritannia, ikke rundt.
- Det nye huset ser mer ut som en rekke murstein enn et hus.

## Valg eieren bør vite om

- Benediktinerne gikk i svart. Svart er bly i denne stilen, så draktene er blå, brune, hvite og grå.
- De 32 prikkene er satt etter det jeg vet om hvor klostrene lå, ikke fra artikkelen. De er spredt litt i byene så de kan telles. Fire ligger i Båhuslen, som var norsk. De fem rosa er kvinneklostre. **Plasseringene bør sjekkes av noen som kan dette.**
- Teksten på arket er åpningen av Æneiden, et romersk dikt. Artikkelen nevner ikke noe bestemt verk.
- Kongen er et symbol, ikke et portrett. Munkene som ber ved en grav, kista med gull og jenta i ruinen er mine egne bilder. Due og lys er min måte å vise bønn for en død på.
- Bakeren viser også ølet, bare som en tønne som skummer.

## Kontrollert

- Musikken ligger 19,3 dB og effektene 28,7 dB under stemmen mens den snakker (Titanic: 19,7 og 22,2). `NIVÅ` er ikke endret. Samlet styrke er -18,3 LUFS.
- Talegjenkjenning på miksen fant alle replikkene, med noen feilhørte ord («dammelbok», «bønner» for bønder).
- 1080p-fila fra GitHub er dekodet fra start til slutt uten feil. Tekstingen er sett på stikkprøver.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt, så jeg vet ikke om musikken er fin, om lutten og blokkfløyta klinger godt, eller om glasset høres ut som glass.
- Jeg har sett filmen som enkeltbilder og tette bildeserier, ikke avspilt i vanlig fart med lyd.
- Loggen sier at filene er lastet opp til R2. Adressen `/video/klostrene/film-1080.mp4` hos lyd-Workeren svarer 404, så jeg har ikke fått åpnet dem derfra. Fila jeg kontrollerte, er den samme kjøringens kopi på GitHub.
- Drakter, plog og bygninger er tegnet etter det jeg vet, ikke sammenlignet med kilder.

## Endret utenfor filmens mappe

- `stiler/glass.js` har fått `verksted()`: hele glassbiter som følger figurene, maling av ansikter og folder uten bly, og bly som holder samme tykkelse når kameraet går langt inn eller ut. Det gamle glasset er ikke endret, så `katedral-glass` skal se ut som før.
- `rendre.json` peker på denne filmen. Ingenting i `motor/` er rørt.
