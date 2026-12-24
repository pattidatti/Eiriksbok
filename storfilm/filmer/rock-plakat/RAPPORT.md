# Rapport: rock-plakat

Utdrag av «Rock'n'roll: Musikken som blandet svart og hvitt», replikk 0-7 og 13-16. Lengde 80,7 sekunder, 1937 bilder.
Ferdig i R2 under `video/rock-plakat/`: `film-1080.mp4` (50 MB), `film-720.mp4`, `film-720-med-tekst.mp4` og `tekst.vtt`.

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | rundt 3 timer og 35 minutter på klokka, også pauser og venting på GitHub |
| Sekunder per bilde, lokalt | 0,3 med fire prosesser i liten størrelse, 1,1 i 1080p mens maskinen gjorde andre ting |
| Sekunder per bilde, GitHub i 1080p | 1,3 til 3,0 (målt på fem av 16 biter) |
| Første kjøring på GitHub | 10 minutter |
| Kjøringen som ble levert | 30 minutter, fordi bitene måtte vente i kø |

Det var tre kjøringer. Den første ble ferdig, men jeg ville rette én ting på kartet. Den andre feilet i monteringen (se under). Den tredje er den som ligger i R2.

## Slik er filmen bygget

- 23 klipp (25 utsnitt), og alle klippene faller på taktslag. Musikken går i 160 slag i minuttet, og rytmenettet er lagt slik at de fleste replikkene starter nær et slag.
- Rhythm and blues og country er skrevet med samme takt og samme akkorder. Når nåla på radioen svinger, byttes sporet. Når de to unge musikerne møtes, spilles begge sporene samtidig, fra hver sin side, og de glir sammen mot midten. Fargene gjør det samme: to trykkfarger oppå hverandre.
- Tittelen trykkes med valse, én farge om gangen. Ordene stemples når de blir sagt.
- På slutten krymper storbandet, og de fire i rockebandet kommer inn med hvert sitt instrument i musikken på ordene elgitar, bass, trommer og sang.
- Tegneverktøyet som andre plakatfilmer kan bruke, ligger i `stiler/plakat.js` (`Ark`, `straaler`, `smett`). Folk, instrumenter og steder ligger i egne filer i filmens mappe og kan flyttes dit hvis stilen velges.

## Fornøyd med

- Folkene. De har ansikt, klær og instrumenter, og de tåler nærbilder. Svarte og hvite musikere er tegnet med de samme delene og like mange detaljer.
- Radioen som omdreiningspunkt, fra første klikk til siste bilde.
- At bilde og musikk forteller det samme om blandingen.

## Ikke bra nok

- Alle ansikter er tegnet i samme vinkel (tre kvart). Det gir et stilisert preg, men blir ensformig i en lang film. Et hode i profil er tegnet, men ikke brukt.
- Armene er litt dukkeaktige. Skuldrene er runde og høye, særlig på kjolene, og danserne beveger seg stivere enn ekte swingdans.
- Hendene på pianoet og på bassen treffer ikke bestemte toner.
- Fargene i overlappen mellom rødt og blått blir mørke og litt grumsete, ikke en ren ny farge.
- Klippet «tenåringene» varer bare halvannet sekund.
- Mange klipp åpner med at folk glir inn nedenfra. Det hører til stilen, men blir brukt ofte.
- Stemmen til mannen som synger, høres ikke. Lydfonten har ingen sanger, så en gitar og en fele har melodien.

## Valg eieren bør se på

- Skiltet «USA 1950-TALLET» og ordet «NORD» er lagt til i bildet. «OSLO 1956» står på en plakat, og er hentet fra artikkelen.
- De tre fabrikkene på kartet ligger omtrent ved Chicago, Detroit og St. Louis, men uten navn, fordi manuset ikke nevner byer. Den oransje flekken er en omtrentlig markering av sørstatene, uten skarp grense.
- Dollarmyntene over musikerne viser at mange musikere kostet mye. Dollartegnet er mitt eget bilde på det.
- Danserne og klubben er fri fantasi, ikke bestemte steder.

## Kontrollert

- Hele filmen er rendret i liten størrelse og kjørt gjennom `kontroll.py`. Alle hopp som er igjen, er klipp, stempelslag, lys som slås på, eller plakatstriper som smetter inn. Den ferdige fila er kontrollert på samme måte.
- Nivåene i `NIVÅ` er ikke endret. Mens fortelleren snakker, ligger musikken 20,4 dB og effektene 28,7 dB under stemmen (Titanic: 19,7 og 22,2). Samlet styrke er målt til -16,7 LUFS.
- Talegjenkjenning på den ferdige lyden finner igjen alle tolv replikkene, med omtrent de samme feilhøringene som i det rene opptaket.
- Den ferdige 1080p-fila er dekodet fra start til slutt uten feil. Lengden stemmer.

## Ikke sjekket

- Ingen har hørt musikken. Jeg har målt nivåer og at bassen treffer slagene, men ikke om den svinger, om instrumentene klinger godt, eller om radiolyden er for tynn.
- Jeg har prøvd å skrive egne melodier, men bassgangen er en vanlig boogie, og jeg har ikke sammenlignet med kjente låter.
- Klær, tog og instrumenter er tegnet etter det jeg vet om tida. De er ikke sjekket mot bilder eller kilder.
- Filmen er sett som stillbilder og tette bildeserier, ikke avspilt i vanlig fart med lyd.
- Videoene i R2 er lastet opp uten feil, men jeg har ikke hentet dem ned igjen derfra. Jeg kontrollerte de samme filene fra GitHub.

## Til motoren

`gjenbruk` i `rendre.json` virker bare når bitene i `mangler` virkelig feilet. Skal en ferdig bit byttes ut, finner `monter.py` både den gamle (`011`) og den nye (`011a`), og stopper med «17 av 16 biter». En liten rettelse er å hoppe over den gamle når det finnes en ny med samme nummer. Jeg har ikke endret motoren, men rendret alt på nytt.
