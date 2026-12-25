# Rapport: Norgesveldet, da Norge var størst i Europa

Film til `/historie/norsk-middelalder/norgesveldet`. 31 replikker, 452 ord, 292 sekunder (4:52). Ett sammenhengende teppe uten harde klipp.

## Stil og idé

Broderi. Stilen hører til tida, og ingen av de tre siste artikkelfilmene (`ar-null` i skyggeteater, `stillehavet` i perlemor, `klostrene` i glass) brukte den. Kongens blå kappe foldes ut og blir havet på kartet. Avtalene er røde tråder fra Bergen. Når avtalene ryker, ryker trådene, og landene rakner. Det som ikke finnes (hæren, borgen, og til slutt de seks skipene), er bar duk med prikkete omriss: tegnet opp, men aldri sydd.

| Tid | Bilde |
|---|---|
| 0:00 | Tinget på Island. Skipet drar tråden over havet |
| 0:36 | Gutten på tronen, striden, kronen, kappen som blir kart |
| 1:04 | Øyene, Grønland og Island sys på |
| 1:47 | Rundt bilde: skatt, lovbok, seks skip, tråden rundt hendene |
| 2:25 | Reisetidene i sydde soler, vinteren på Grønland. Rundt bilde: bøndene og brevet som kom for sent |
| 3:06 | Flåten i 1263. Rundt bilde: natta i Kirkwall. Magnus og sølvet |
| 3:42 | Koggene, skipene som blir færre, kronen til København, pantet, landene som rakner |
| 4:35 | Tom trone. Mannen på stranda med sin ende av tråden |

## Tid

| | |
|---|---|
| Fra start til ferdig film i R2 | 14.31 til 16.27 UTC, rundt to timer |
| Et bilde i 1080p i skyøkta | rundt 1 sekund med fire rendringer samtidig |
| Et bilde i 1080p hos GitHub | 0,8 til 1,8 sekunder, median 1,1 (stikkprøve på 9 av 48 biter) |
| Kjøringen som ble levert | 36 minutter, med venting på ledige maskiner |

Stemmen brukte ett opptak. Målt klangskifte er 0,49 (grensen er 1,0).

## Porter

Alle er grønne på den ferdige fila: 59 % tale, 22 pauser på minst tre sekunder, 0 harde klipp, ingen svarte eller hvite bilder, 1,9 sekunder som lengste stille bilde. `sammenlign.py` er grønn (største avvik 8,3, grensen er 18). `kontroll.py` finner ingen hopp, og kameraet nøler ingen steder. Musikken ligger 19,3 dB og effektene 26,9 dB under stemmen. `NIVÅ` er ikke endret.

## Tre kjøringer, og hva som var galt

- **Første** hadde åtte harde klipp: hos GitHub forsvant det meste av bildet mens et rundt bilde var lite på kartet. Det syntes ikke i skyøkta. Trolig er det samme slags feil som `ar-null` skrev om.
- **Andre** rendret åtte biter på nytt med egen tømming av tegnelista (`toem` i `broderi.js`). Det reddet kartet, men ikke innholdet i de runde bildene.
- **Tredje** tvang all tegning over på prosessoren (`cpu.js`, importert først). Feilen ble borte, og hvert bilde tok omtrent halvparten så lang tid hos GitHub. Årsaken i nettleseren er ikke funnet, bare omgått.

**Forslag til de neste:** legg det samme i `motor/film.html`, så alle tegnede filmer får det. Jeg har ikke rørt motoren, og andre stiler er ikke prøvd med det.

## Fornøyd med

- Kappen som blir kart, og at vi er i samme teppe hele veien.
- Hullene i sømmen, først for hæren som aldri kom, til slutt for skipene som uteble.
- Lyset som slukner i Kirkwall.

## Ikke bra nok

- Nesten halve filmen er kart. Fra 3:42 til 4:30 er vi der i ett strekk, og 1468 og 1469 er det roligste partiet.
- Figurene på kartet er små, så følelsene synes dårlig. Skipene i flåten ligger tett oppå hverandre.
- Navnene på øyene er små på mobil når hele kartet vises.
- Gutten på 13 ligner en liten voksen.

## Valg eieren bør vite om

- Kroppene og ansiktene bygger på figurverktøyet fra `normandie-broderi` (også tronen og bølgene). Drakter, scener, kart, skip, hus og alt annet er nytt.
- Kappen, trådene, den gamle mannen på stranda og budbringeren er mine bilder. De to bøndene på Færøyene står i artikkelen, men brevet til dem er en tenkt hendelse, og stemmen sier «tenk deg».
- Hele Grønland er farget, slik artikkelen regner arealet. Nordboerne bodde bare i sørvest. Norge har dagens grenser, med Jemtland og Bohuslän lagt til omtrentlig. Små øyer er forstørret.
- Solene langs rutene viser at det tar lang tid. De er ikke et nøyaktig antall dager.

## Ikke sjekket

- Ingen har hørt lyden. Den er bare målt. Talegjenkjenning på ti replikker fant alle årstall og navn, med noen skrivefeil.
- Jeg har sett filmen som bildeserier, ikke avspilt i vanlig fart med lyd.
- Drakter, skip og bygninger er tegnet etter det jeg vet, ikke sammenlignet med kilder.

## Endret utenfor filmens mappe

`stiler/broderi.js` (flere bokstaver og tall, og `toem`), én linje i `stiler/STILER.md`, og fila under `src/features/film/video/`. `normandie-broderi` er ikke rendret på nytt etter endringen.
